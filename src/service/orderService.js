const orderRepository = require('../repository/orderRepository');
const giftRepository = require('../repository/giftRepository');
const elfRepository = require('../repository/elfRepository');
const validators = require('./validators');

function toOrderResponse(order) {
  validators.validateStoredOrder(order);

  const elf = order.assignedTo && order.assignedTo.name
    ? {
        id: order.assignedTo._id.toString(),
        name: order.assignedTo.name,
      }
    : null;
  const gifts = order.giftIds.map((gift) => ({
    id: gift._id.toString(),
    name: gift.name,
  }));

  return {
    id: order._id.toString(),
    childName: order.childName,
    gifts,
    assignedTo: order.assignedTo
      ? (order.assignedTo._id || order.assignedTo).toString()
      : null,
    elf,
    status: order.status,
    createdAt: order.createdAt,
  };
}

function toGuestOrderResponse(order) {
  validators.validateStoredOrder(order);
  const gifts = order.giftIds.map((gift) => ({
    id: gift._id.toString(),
    name: gift.name,
  }));

  return {
    id: order._id.toString(),
    childName: order.childName,
    gifts,
    status: order.status,
    createdAt: order.createdAt,
  };
}

async function restoreGiftStock(giftId) {
  const restoredGift = await giftRepository.restoreStock(giftId);
  if (!restoredGift) {
    const error = new Error('Could not restore gift stock after order creation failed');
    error.status = 500;
    throw error;
  }
}

async function getAllOrders(role) {
  const orders = await orderRepository.findAll();
  return orders.map((order) =>
    role === 'admin' ? toOrderResponse(order) : toGuestOrderResponse(order)
  );
}

async function getOrderById(id, role) {
  validators.validateOrderId(id);

  const order = await orderRepository.findById(id);
  if (!order) {
    const error = new Error('Order not found');
    error.status = 404;
    throw error;
  }

  return role === 'admin' ? toOrderResponse(order) : toGuestOrderResponse(order);
}

async function createOrder(orderInput) {
  const { childName, giftIds } = validators.validateOrderInput(orderInput);
  const reservedGifts = [];
  const gifts = [];

  for (const giftId of giftIds) {
    const gift = await giftRepository.findById(giftId);
    if (!gift) {
      const error = new Error('Gift not found');
      error.status = 404;
      throw error;
    }
    gifts.push(gift);
  }

  for (const gift of gifts) {
    const reservedGift = await giftRepository.decrementStock(gift._id);
    if (!reservedGift) {
      for (const reservedGiftId of reservedGifts) {
        await restoreGiftStock(reservedGiftId);
      }

      const error = new Error('Gift is sold out');
      error.status = 409;
      throw error;
    }
    reservedGifts.push(gift._id);
  }

  let order;
  try {
    order = await orderRepository.create({
      childName,
      giftIds: reservedGifts,
      status: 'pending',
    });
  } catch (error) {
    for (const reservedGiftId of reservedGifts) {
      await restoreGiftStock(reservedGiftId);
    }
    throw error;
  }

  await order.populate('giftIds', 'name');
  return toOrderResponse(order);
}

async function reserveOrder(orderId, elfId) {
  validators.validateReservationInput(orderId, elfId);

  const [order, elf] = await Promise.all([
    orderRepository.findById(orderId),
    elfRepository.findById(elfId),
  ]);

  if (!order) {
    const error = new Error('Order not found');
    error.status = 404;
    throw error;
  }
  if (!elf) {
    const error = new Error('Elf not found');
    error.status = 404;
    throw error;
  }
  if (order.assignedTo) {
    const error = new Error('Order is already assigned to an elf');
    error.status = 409;
    throw error;
  }
  if (order.status !== 'pending') {
    const error = new Error('Only pending orders can be reserved');
    error.status = 409;
    throw error;
  }
  if (elf.status !== 'free') {
    const error = new Error('Elf is not available');
    error.status = 409;
    throw error;
  }

  const claimedElf = await elfRepository.changeStatus(elfId, 'free', 'busy');
  if (!claimedElf) {
    const error = new Error('Elf is not available');
    error.status = 409;
    throw error;
  }

  let updated;
  try {
    updated = await orderRepository.reserve(orderId, elfId);
  } catch (error) {
    const releasedElf = await elfRepository.changeStatus(elfId, 'busy', 'free');
    if (!releasedElf) {
      const releaseError = new Error('Could not release elf after reservation failed');
      releaseError.status = 500;
      throw releaseError;
    }
    throw error;
  }

  if (!updated) {
    const releasedElf = await elfRepository.changeStatus(elfId, 'busy', 'free');
    if (!releasedElf) {
      const error = new Error('Could not release elf after reservation failed');
      error.status = 500;
      throw error;
    }

    const currentOrder = await orderRepository.findById(orderId);
    if (!currentOrder) {
      const error = new Error('Order not found');
      error.status = 404;
      throw error;
    }
    const error = currentOrder.assignedTo
      ? new Error('Order is already assigned to an elf')
      : new Error('Only pending orders can be reserved');
    error.status = 409;
    throw error;
  }

  return toOrderResponse(updated);
}

async function changeOrderStatus(id, status) {
  validators.validateOrderId(id);
  validators.validateOrderStatus(status);

  const order = await orderRepository.findById(id);
  if (!order) {
    const error = new Error('Order not found');
    error.status = 404;
    throw error;
  }
  if (order.status === status) {
    const error = new Error('Order already has this status');
    error.status = 409;
    throw error;
  }

  if (!order.assignedTo) {
    const error = new Error('An elf must be assigned before changing the order status');
    error.status = 409;
    throw error;
  }

  const allowedNextStatus = {
    pending: 'reserved',
    reserved: 'packed',
  };
  if (allowedNextStatus[order.status] !== status) {
    const error = new Error('Invalid order status transition');
    error.status = 409;
    throw error;
  }

  const updated = await orderRepository.changeStatus(id, order.status, status);
  if (!updated) {
    const error = new Error('Invalid order status transition');
    error.status = 409;
    throw error;
  }

  if (status === 'packed') {
    const elfId = order.assignedTo._id || order.assignedTo;
    const releasedElf = await elfRepository.changeStatus(elfId, 'busy', 'free');
    if (!releasedElf) {
      const revertedOrder = await orderRepository.changeStatus(id, 'packed', 'reserved');
      if (!revertedOrder) {
        const error = new Error('Could not restore order after elf release failed');
        error.status = 500;
        throw error;
      }

      const error = new Error('Could not release elf after packing order');
      error.status = 409;
      throw error;
    }
  }

  return toOrderResponse(updated);
}

module.exports = {
  getAllOrders,
  getOrderById,
  createOrder,
  reserveOrder,
  changeOrderStatus,
};

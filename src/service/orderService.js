const orderRepository = require('../repository/orderRepository');
const giftRepository = require('../repository/giftRepository');
const elfRepository = require('../repository/elfRepository');
const validators = require('./validators');

function toOrderResponse(order) {
  validators.validateStoredOrder(order);

  return {
    id: order._id.toString(),
    childName: order.childName,
    gift: {
      id: order.giftId._id.toString(),
      name: order.giftId.name,
    },
    assignedTo: order.assignedTo ? order.assignedTo.toString() : null,
    status: order.status,
    createdAt: order.createdAt,
  };
}

async function getAllOrders() {
  const orders = await orderRepository.findAll();
  return orders.map(toOrderResponse);
}

async function getOrderById(id) {
  validators.validateOrderId(id);

  const order = await orderRepository.findById(id);
  if (!order) {
    const error = new Error('Order not found');
    error.status = 404;
    throw error;
  }

  return toOrderResponse(order);
}

async function createOrder(orderInput) {
  const { childName, giftId } = validators.validateOrderInput(orderInput);

  const gift = await giftRepository.findById(giftId);
  if (!gift) {
    const error = new Error('Gift not found');
    error.status = 404;
    throw error;
  }

  const order = await orderRepository.create({
    childName,
    giftId: gift._id,
    status: 'pending',
  });
  await order.populate('giftId', 'name');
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

  const updated = await orderRepository.assignElf(orderId, elfId);
  if (!updated) {
    const error = new Error('Order is already assigned to an elf');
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
  return toOrderResponse(updated);
}

module.exports = {
  getAllOrders,
  getOrderById,
  createOrder,
  reserveOrder,
  changeOrderStatus,
};

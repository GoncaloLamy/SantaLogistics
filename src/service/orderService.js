const orderRepository = require('../repository/orderRepository');
const mongoose = require('mongoose');

const orderStatuses = ['pending', 'reserved', 'packed'];

function toOrderResponse(order) {
  if (!orderStatuses.includes(order.status)) {
    const error = new Error('Order has an invalid status');
    error.status = 500;
    throw error;
  }

  if (!order.giftId) {
    const error = new Error('Gift not found for order');
    error.status = 404;
    throw error;
  }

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
  if (!mongoose.isObjectIdOrHexString(id)) {
    const error = new Error('Invalid order id');
    error.status = 400;
    throw error;
  }

  const order = await orderRepository.findById(id);
  if (!order) {
    const error = new Error('Order not found');
    error.status = 404;
    throw error;
  }

  return toOrderResponse(order);
}

module.exports = { getAllOrders, getOrderById };

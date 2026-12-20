const Order = require('../models/order');

function findAll() {
  return Order.find().populate('giftId', 'name').sort({ createdAt: 1 });
}

function findById(id) {
  return Order.findById(id).populate('giftId', 'name');
}

function create(order) {
  return Order.create(order);
}

function assignElf(orderId, elfId) {
  return Order.findOneAndUpdate(
    { _id: orderId, assignedTo: null },
    { $set: { assignedTo: elfId } },
    { new: true, runValidators: true }
  ).populate('giftId', 'name');
}

function changeStatus(orderId, currentStatus, status) {
  return Order.findOneAndUpdate(
    { _id: orderId, assignedTo: { $ne: null }, status: currentStatus },
    { $set: { status } },
    { new: true, runValidators: true }
  ).populate('giftId', 'name');
}

module.exports = { findAll, findById, create, assignElf, changeStatus };

const Order = require('../models/order');

function populateOrder(query) {
  return query.populate('giftIds', 'name').populate('assignedTo', 'name');
}

function findAll() {
  return populateOrder(Order.find()).sort({ createdAt: 1 });
}

function findById(id) {
  return populateOrder(Order.findById(id));
}

function create(order) {
  return Order.create(order);
}

function reserve(orderId, elfId) {
  return populateOrder(
    Order.findOneAndUpdate(
      { _id: orderId, assignedTo: null, status: 'pending' },
      { $set: { assignedTo: elfId, status: 'reserved' } },
      { new: true, runValidators: true }
    )
  );
}

function changeStatus(orderId, currentStatus, status) {
  return populateOrder(
    Order.findOneAndUpdate(
      { _id: orderId, assignedTo: { $ne: null }, status: currentStatus },
      { $set: { status } },
      { new: true, runValidators: true }
    )
  );
}

module.exports = { findAll, findById, create, reserve, changeStatus };

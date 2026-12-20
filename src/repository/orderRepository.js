const Order = require('../models/order');

function findAll() {
  return Order.find().populate('giftId', 'name').sort({ createdAt: 1 });
}

function findById(id) {
  return Order.findById(id).populate('giftId', 'name');
}

module.exports = { findAll, findById };

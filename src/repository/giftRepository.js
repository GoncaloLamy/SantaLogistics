const Gift = require('../models/gift');

function findAll() {
  return Gift.find().sort({ name: 1 });
}

function findById(id) {
  return Gift.findById(id);
}

function findByNameAndType(name, type) {
  return Gift.findOne({ name, type });
}

function create(gift) {
  return Gift.create(gift);
}

function decrementStock(giftId) {
  return Gift.findOneAndUpdate(
    { _id: giftId, availableStock: { $gt: 0 } },
    { $inc: { availableStock: -1 } },
    { new: true, runValidators: true }
  );
}

function restoreStock(giftId) {
  return Gift.findByIdAndUpdate(giftId, { $inc: { availableStock: 1 } });
}

module.exports = {
  findAll,
  findById,
  findByNameAndType,
  create,
  decrementStock,
  restoreStock,
};

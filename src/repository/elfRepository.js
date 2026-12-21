const Elf = require('../models/elf');

function findAll() {
  return Elf.find().sort({ name: 1 });
}

function findById(id) {
  return Elf.findById(id);
}

function changeStatus(elfId, currentStatus, status) {
  return Elf.findOneAndUpdate(
    { _id: elfId, status: currentStatus },
    { $set: { status } },
    { returnDocument: 'after', runValidators: true }
  );
}

module.exports = { findAll, findById, changeStatus };

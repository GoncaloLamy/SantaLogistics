const Elf = require('../models/elf');

function findAll() {
  return Elf.find().sort({ name: 1 });
}

function findById(id) {
  return Elf.findById(id);
}

module.exports = { findAll, findById };

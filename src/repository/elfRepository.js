const Elf = require('../models/elf');

function findAll() {
  return Elf.find().sort({ name: 1 });
}

module.exports = { findAll };

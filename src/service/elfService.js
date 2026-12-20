const elfRepository = require('../repository/elfRepository');
const mongoose = require('mongoose');

function getAllElfs() {
  return elfRepository.findAll();
}

async function getElfById(id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    const error = new Error('Invalid elf id');
    error.status = 400;
    throw error;
  }

  const elf = await elfRepository.findById(id);
  if (!elf) {
    const error = new Error('Elf not found');
    error.status = 404;
    throw error;
  }

  return elf;
}

module.exports = { getAllElfs, getElfById };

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

module.exports = { findAll, findById, findByNameAndType, create };

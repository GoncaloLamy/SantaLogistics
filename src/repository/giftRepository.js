const Gift = require('../models/gift');

function findAll() {
  return Gift.find().sort({ name: 1 });
}

function findById(id) {
  return Gift.findById(id);
}

module.exports = { findAll, findById };

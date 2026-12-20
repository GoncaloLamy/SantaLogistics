const Gift = require('../models/gift');

function findAll() {
  return Gift.find().sort({ name: 1 });
}

module.exports = { findAll };

const giftRepository = require('../repository/giftRepository');
const mongoose = require('mongoose');

function getAllGifts() {
  return giftRepository.findAll();
}

async function getGiftById(id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    const error = new Error('Invalid gift id');
    error.status = 400;
    throw error;
  }

  const gift = await giftRepository.findById(id);
  if (!gift) {
    const error = new Error('Gift not found');
    error.status = 404;
    throw error;
  }

  return gift;
}

module.exports = { getAllGifts, getGiftById };

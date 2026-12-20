const giftRepository = require('../repository/giftRepository');

function getAllGifts() {
  return giftRepository.findAll();
}

module.exports = { getAllGifts };

const giftService = require('../service/giftService');

async function getGifts(req, res) {
  const gifts = await giftService.getAllGifts();
  res.status(200).json(gifts);
}

module.exports = { getGifts };

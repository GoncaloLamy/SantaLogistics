const giftService = require('../service/giftService');

async function getGifts(req, res) {
  const gifts = await giftService.getAllGifts();
  res.status(200).json(gifts);
}

async function getGiftById(req, res) {
  const gift = await giftService.getGiftById(req.params.id);
  res.status(200).json(gift);
}

module.exports = { getGifts, getGiftById };

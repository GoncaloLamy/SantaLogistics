const giftRepository = require('../repository/giftRepository');
const validators = require('./validators');

async function getAllGifts() {
  const gifts = await giftRepository.findAll();

  return gifts.map((gift) => ({
    id: gift._id ? gift._id.toString() : gift.id,
    name: gift.name,
    type: gift.type,
    availableStock: gift.availableStock,
  }));
}

async function getGiftById(id) {
  validators.validateGiftId(id);

  const gift = await giftRepository.findById(id);
  if (!gift) {
    const error = new Error('Gift not found');
    error.status = 404;
    throw error;
  }

  return gift;
}

async function createGift(giftInput) {
  const { name, type, availableStock } = validators.validateGiftInput(giftInput);

  const existingGift = await giftRepository.findByNameAndType(name, type);
  if (existingGift) {
    const error = new Error('Gift already exists');
    error.status = 409;
    throw error;
  }

  try {
    return await giftRepository.create({ name, type, availableStock });
  } catch (error) {
    if (error && error.code === 11000) {
      const duplicateError = new Error('Gift already exists');
      duplicateError.status = 409;
      throw duplicateError;
    }
    throw error;
  }
}

module.exports = { getAllGifts, getGiftById, createGift };

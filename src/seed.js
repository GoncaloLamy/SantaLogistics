const path = require('path');
require('dotenv').config({
  path: path.resolve(__dirname, '../.env'),
  override: true,
});

const mongoose = require('mongoose');
const Gift = require('./models/gift');

const gifts = [
  {
    name: 'Teddy Bear',
    type: 'toy',
    status: 'not taken',
    elfId: null,
    availableStock: 10,
  },
  {
    name: 'Storybook',
    type: 'book',
    status: 'not taken',
    elfId: null,
    availableStock: 10,
  },
  {
    name: 'Candy Cane',
    type: 'candy',
    status: 'not taken',
    elfId: null,
    availableStock: 10,
  },
];

async function seedGifts() {
  const mongoUri =
    process.env.MONGO_URI ||
    process.env.MONGODB_URI ||
    'mongodb://127.0.0.1:27017/santalogistics';

  try {
    await mongoose.connect(mongoUri);
    await Promise.all(
      gifts.map(({ type, ...gift }) =>
        Gift.findOneAndUpdate(
          { type },
          { $set: { ...gift, type } },
          { upsert: true, returnDocument: 'after', runValidators: true }
        )
      )
    );
    console.log('Seeded 3 gifts');
  } catch (error) {
    console.error(`Gift seeding failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  seedGifts();
}

module.exports = { seedGifts };
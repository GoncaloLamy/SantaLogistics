const path = require('path');
require('dotenv').config({
  path: path.resolve(__dirname, '../.env'),
  override: true,
});

const mongoose = require('mongoose');
const Gift = require('./models/gift');
const Elf = require('./models/elf');
const Order = require('./models/order');

const gifts = [
  {
    name: 'Teddy Bear',
    type: 'toy',
    availableStock: 10,
  },
  {
    name: 'Storybook',
    type: 'book',
    availableStock: 10,
  },
  {
    name: 'Candy Cane',
    type: 'candy',
    availableStock: 10,
  },
];

const elfs = [
  { name: 'Bernard', status: 'free' },
  { name: 'Jingle', status: 'free' },
  { name: 'Snowflake', status: 'free' },
];

async function seedGifts() {
  const mongoUri =
    process.env.MONGO_URI ||
    process.env.MONGODB_URI ||
    'mongodb://127.0.0.1:27017/santalogistics';

  try {
    await mongoose.connect(mongoUri);
    await Gift.deleteMany({});
    const seededGifts = await Gift.insertMany(gifts);
    const orders = [
      {
        childName: 'Emma',
        giftIds: [seededGifts[0]._id, seededGifts[1]._id, seededGifts[2]._id],
        status: 'pending',
      },
      { childName: 'Oliver', giftIds: [seededGifts[1]._id], status: 'pending' },
      { childName: 'Lucas', giftIds: [seededGifts[2]._id], status: 'pending' },
    ];
    await Order.deleteMany({});
    await Order.insertMany(orders);
    const stockUpdates = await Promise.all(
      orders.flatMap(({ giftIds }) =>
        giftIds.map((giftId) => Gift.updateOne(
          { _id: giftId, availableStock: { $gt: 0 } },
          { $inc: { availableStock: -1 } }
        ))
      )
    );
    if (stockUpdates.some((result) => result.modifiedCount !== 1)) {
      throw new Error('Could not decrement stock for all seeded orders');
    }

    await Promise.all(
      elfs.map((elf) =>
        Elf.findOneAndUpdate(
          { name: elf.name },
          { $set: elf },
          { upsert: true, returnDocument: 'after', runValidators: true }
        )
      )
    );
    console.log('Seeded 3 gifts, 3 orders and 3 elfs');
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
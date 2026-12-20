import { afterAll, beforeAll } from 'vitest';
import path from 'path';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Gift from '../src/models/gift.js';

dotenv.config({
  path: path.resolve(process.cwd(), '.env'),
  override: true,
  quiet: true,
});

const mongoUrl = new URL(
  process.env.MONGO_URI ||
    process.env.MONGODB_URI ||
    'mongodb://127.0.0.1:27017/santalogistics'
);
mongoUrl.pathname = '/santalogistics-test';

const gifts = [
  { name: 'Teddy Bear', type: 'toy', availableStock: 10 },
  { name: 'Storybook', type: 'book', availableStock: 10 },
  { name: 'Candy Cane', type: 'candy', availableStock: 10 },
];

beforeAll(async () => {
  await mongoose.connect(mongoUrl.toString());
  await Promise.all(
    gifts.map((gift) =>
      Gift.findOneAndUpdate(
        { type: gift.type },
        { $setOnInsert: { ...gift, status: 'not taken', elfId: null } },
        { upsert: true, runValidators: true }
      )
    )
  );
});

afterAll(async () => {
  await mongoose.disconnect();
});

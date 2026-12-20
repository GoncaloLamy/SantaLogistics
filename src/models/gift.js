const mongoose = require('mongoose');

const giftSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      required: true,
      enum: ['toy', 'book', 'candy'],
      unique: true,
    },
    status: {
      type: String,
      enum: ['taken', 'not taken'],
      default: 'not taken',
    },
    elfId: {
      type: String,
      default: null,
    },
    availableStock: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    toJSON: {
      transform(_document, gift) {
        gift.id = gift._id.toString();
        delete gift._id;
        delete gift.__v;
        return gift;
      },
    },
  }
);

module.exports = mongoose.models.Gift || mongoose.model('Gift', giftSchema);

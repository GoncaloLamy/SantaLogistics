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
      trim: true,
    },
    availableStock: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'availableStock must be a whole number',
      },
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

giftSchema.index({ name: 1, type: 1 }, { unique: true });

module.exports = mongoose.models.Gift || mongoose.model('Gift', giftSchema);

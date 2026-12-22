const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    childName: {
      type: String,
      required: true,
      trim: true,
    },
    giftIds: {
      type: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Gift',
      }],
      required: true,
      validate: {
        validator(value) {
          if (!value || value.length === 0) {
            return false;
          }
          if (value.length > 3) {
            return false;
          }
          const uniqueIds = new Set(value.map((id) => id.toString()));
          return uniqueIds.size === value.length;
        },
        message: 'An order can contain at most 3 unique gifts',
      },
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Elf',
      default: null,
    },
    status: {
      type: String,
      enum: ['pending', 'reserved', 'packed'],
      default: 'pending',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    toJSON: {
      transform(_document, order) {
        order.id = order._id.toString();
        delete order._id;
        delete order.__v;
        return order;
      },
    },
  }
);

module.exports = mongoose.models.Order || mongoose.model('Order', orderSchema);

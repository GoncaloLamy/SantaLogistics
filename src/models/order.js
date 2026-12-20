const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    childName: {
      type: String,
      required: true,
      trim: true,
    },
    giftId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Gift',
      required: true,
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

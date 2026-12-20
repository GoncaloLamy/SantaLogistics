const mongoose = require('mongoose');

const elfSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      required: true,
      enum: ['busy', 'free'],
      default: 'free',
    },
  },
  {
    toJSON: {
      transform(_document, elf) {
        elf.id = elf._id.toString();
        delete elf._id;
        delete elf.__v;
        return elf;
      },
    },
  }
);

module.exports = mongoose.models.Elf || mongoose.model('Elf', elfSchema);

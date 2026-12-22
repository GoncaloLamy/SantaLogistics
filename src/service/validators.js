const mongoose = require('mongoose');

const orderStatuses = ['pending', 'reserved', 'packed'];

function throwValidationError(message, status = 400) {
  const error = new Error(message);
  error.status = status;
  throw error;
}

function validateGiftId(id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throwValidationError('Invalid gift id');
  }
}

function validateGiftInput(giftInput = {}) {
  const name = typeof giftInput.name === 'string' ? giftInput.name.trim() : '';
  const type = typeof giftInput.type === 'string' ? giftInput.type.trim() : '';
  const availableStock = giftInput.availableStock;

  if (!name || !type) {
    throwValidationError('Name and type are required');
  }

  if (
    typeof availableStock !== 'number' ||
    !Number.isInteger(availableStock) ||
    availableStock < 0
  ) {
    throwValidationError('availableStock must be a whole number of 0 or more');
  }

  return { name, type, availableStock };
}

function validateOrderId(id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throwValidationError('Invalid order id');
  }
}

function validateOrderInput(orderInput = {}) {
  const childName =
    typeof orderInput.childName === 'string' ? orderInput.childName.trim() : '';
  const giftIds = orderInput.giftIds;

  if (!childName || !Array.isArray(giftIds) || giftIds.length === 0) {
    throwValidationError('childName and giftIds are required');
  }
  if (giftIds.length > 3) {
    throwValidationError('An order can contain at most 3 gifts');
  }
  giftIds.forEach(validateGiftId);
  if (new Set(giftIds.map((id) => id.toString())).size !== giftIds.length) {
    throwValidationError('An order cannot contain duplicate gifts');
  }

  return { childName, giftIds };
}

function validateReservationInput(orderId, elfId) {
  if (!orderId || !elfId) {
    throwValidationError('orderId and elfId are required');
  }
  if (
    !mongoose.isObjectIdOrHexString(orderId) ||
    !mongoose.isObjectIdOrHexString(elfId)
  ) {
    throwValidationError('Invalid order id or elf id');
  }
}

function validateOrderStatus(status) {
  if (!orderStatuses.includes(status)) {
    throwValidationError('Invalid order status');
  }
}

function validateStoredOrder(order) {
  if (!orderStatuses.includes(order.status)) {
    throwValidationError('Order has an invalid status', 500);
  }

  if (!order.giftIds || order.giftIds.length === 0) {
    throwValidationError('Gifts not found for order', 404);
  }
}

module.exports = {
  validateGiftId,
  validateGiftInput,
  validateOrderId,
  validateOrderInput,
  validateReservationInput,
  validateOrderStatus,
  validateStoredOrder,
};

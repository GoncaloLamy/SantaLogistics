const orderService = require('../service/orderService');
const validators = require('../service/validators');

async function getOrders(req, res) {
  const orders = await orderService.getAllOrders(req.role);
  res.status(200).json(orders);
}

async function getOrderById(req, res) {
  const order = await orderService.getOrderById(req.params.id, req.role);
  res.status(200).json(order);
}

async function createOrder(req, res) {
  const order = await orderService.createOrder(req.body);
  res.status(201).json(order);
}

async function reserveOrder(req, res) {
  validators.validateReservationInput(req.body && req.body.orderId, req.body && req.body.elfId);
  if (req.role !== 'admin') {
    const error = new Error('Admin access required');
    error.status = 403;
    throw error;
  }

  const order = await orderService.reserveOrder(req.body.orderId, req.body.elfId);
  res.status(200).json(order);
}

async function changeOrderStatus(req, res) {
  const order = await orderService.changeOrderStatus(req.params.id, req.body.status);
  res.status(200).json(order);
}

async function packOrder(req, res) {
  const order = await orderService.changeOrderStatus(req.params.id, 'packed');
  res.status(200).json(order);
}

module.exports = { getOrders, getOrderById, createOrder, reserveOrder, changeOrderStatus, packOrder };

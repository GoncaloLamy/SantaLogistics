const orderService = require('../service/orderService');

async function getOrders(req, res) {
  const orders = await orderService.getAllOrders();
  res.status(200).json(orders);
}

async function getOrderById(req, res) {
  const order = await orderService.getOrderById(req.params.id);
  res.status(200).json(order);
}

async function createOrder(req, res) {
  const order = await orderService.createOrder(req.body);
  res.status(201).json(order);
}

async function reserveOrder(req, res) {
  const order = await orderService.reserveOrder(req.body.orderId, req.body.elfId);
  res.status(200).json(order);
}

async function changeOrderStatus(req, res) {
  const order = await orderService.changeOrderStatus(req.params.id, req.body.status);
  res.status(200).json(order);
}

module.exports = { getOrders, getOrderById, createOrder, reserveOrder, changeOrderStatus };

const orderService = require('../service/orderService');

async function getOrders(req, res) {
  const orders = await orderService.getAllOrders();
  res.status(200).json(orders);
}

async function getOrderById(req, res) {
  const order = await orderService.getOrderById(req.params.id);
  res.status(200).json(order);
}

module.exports = { getOrders, getOrderById };

const express = require('express');
const giftController = require('../controllers/giftController');
const elfController = require('../controllers/elfController');
const orderController = require('../controllers/orderController');

const routers = express.Router();

routers.get('/', (req, res) => {
  res.status(200).json({ message: 'SantaLogistics server is running' });
});

routers.get('/api/gifts', giftController.getGifts);
routers.get('/api/gifts/:id', giftController.getGiftById);
routers.get('/api/gift/:id', giftController.getGiftById);
routers.get('/api/elfs', elfController.getElfs);
routers.get('/api/elfs/:id', elfController.getElfById);
routers.get('/api/orders', orderController.getOrders);
routers.get('/api/orders/:id', orderController.getOrderById);

module.exports = routers;

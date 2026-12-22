const express = require('express');
const giftController = require('../controllers/giftController');
const elfController = require('../controllers/elfController');
const orderController = require('../controllers/orderController');
const authController = require('../controllers/authController');
const requireAdmin = require('../middleware/requireAdmin');

const routers = express.Router();

routers.get('/', (req, res) => {
  res.status(200).json({ message: 'SantaLogistics server is running' });
});

routers.post('/api/login', authController.login);
routers.get('/api/gifts', giftController.getGifts);
routers.get('/api/gifts/:id', giftController.getGiftById);
routers.get('/api/gift/:id', giftController.getGiftById);
routers.get('/api/elfs', elfController.getElfs);
routers.get('/api/elfs/:id', elfController.getElfById);
routers.get('/api/orders', orderController.getOrders);
routers.get('/api/orders/:id', orderController.getOrderById);
routers.post('/api/gifts', requireAdmin, giftController.createGift);
routers.post('/api/orders', requireAdmin, orderController.createOrder);
routers.post('/api/reservations', orderController.reserveOrder);
routers.patch('/api/orders/:id/pack', requireAdmin, orderController.packOrder);
routers.patch('/api/orders/:id/status', requireAdmin, orderController.changeOrderStatus);
routers.post('/api/orders/:id/status', requireAdmin, orderController.changeOrderStatus);

module.exports = routers;

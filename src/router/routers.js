const express = require('express');
const giftController = require('../controllers/giftController');

const routers = express.Router();

routers.get('/', (req, res) => {
  res.status(200).json({ message: 'SantaLogistics server is running' });
});

routers.get('/api/gifts', giftController.getGifts);

module.exports = routers;

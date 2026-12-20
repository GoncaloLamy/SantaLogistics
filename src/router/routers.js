const express = require('express');
const giftController = require('../controllers/giftController');
const elfController = require('../controllers/elfController');

const routers = express.Router();

routers.get('/', (req, res) => {
  res.status(200).json({ message: 'SantaLogistics server is running' });
});

routers.get('/api/gifts', giftController.getGifts);
routers.get('/api/elfs', elfController.getElfs);

module.exports = routers;

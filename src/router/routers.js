const express = require('express');

const routers = express.Router();

routers.get('/', (req, res) => {
  res.status(200).json({ message: 'SantaLogistics server is running' });
});

module.exports = routers;

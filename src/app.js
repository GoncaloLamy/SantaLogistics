const express = require('express');
const path = require('path');
const router = require('./router/routers');
const errorHandler = require('./middleware/errorHandler');
const setRole = require('./middleware/setRole');

const app = express();

app.use(express.json());
app.use(setRole);
const publicDirectory = path.join(__dirname, '../public');

app.get('/orders', (req, res) => {
  res.sendFile(path.join(publicDirectory, 'orders.html'));
});

app.get('/gifts', (req, res) => {
  res.sendFile(path.join(publicDirectory, 'gifts.html'));
});

app.get('/reservations', (req, res) => {
  res.sendFile(path.join(publicDirectory, 'reservations.html'));
});

app.use(express.static(publicDirectory));
app.use(router);

app.use(errorHandler);

module.exports = app;
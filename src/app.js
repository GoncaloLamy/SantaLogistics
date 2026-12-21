const express = require('express');
const path = require('path');
const router = require('./router/routers');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(express.json());
const publicDirectory = path.join(__dirname, '../public');

app.get('/api/gifts', (req, res, next) => {
  const accept = req.headers.accept || '';
  if (accept.includes('text/html')) {
    res.sendFile(path.join(publicDirectory, 'gifts.html'));
    return;
  }
  next();
});

app.use(express.static(publicDirectory));
app.use(router);

app.use(errorHandler);

module.exports = app;
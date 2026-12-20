const express = require('express');
const router = require('./router/routers');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(express.json());
app.use(router);



app.use(errorHandler);

module.exports = app;
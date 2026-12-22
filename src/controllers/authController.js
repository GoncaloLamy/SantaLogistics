const authService = require('../service/authService');

async function login(req, res) {
  const result = authService.login(req.body && req.body.pin);
  res.status(200).json(result);
}

module.exports = { login };

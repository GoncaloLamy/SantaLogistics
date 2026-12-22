function setRole(req, res, next) {
  const pin = req.get('x-pin');

  if (pin && pin === process.env.ADMIN_PIN) {
    req.role = 'admin';
  } else if (pin && pin === process.env.GUEST_PIN) {
    req.role = 'guest';
  } else {
    req.role = 'guest';
  }

  next();
}

module.exports = setRole;

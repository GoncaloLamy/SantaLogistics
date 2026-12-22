function login(pin) {
  const normalizedPin = typeof pin === 'number' ? pin.toString() : pin;

  if (typeof normalizedPin !== 'string' || !/^\d{4}$/.test(normalizedPin)) {
    const error = new Error('Invalid pin');
    error.status = 401;
    throw error;
  }

  if (normalizedPin === process.env.ADMIN_PIN) {
    return { role: 'admin' };
  }
  if (normalizedPin === process.env.GUEST_PIN) {
    return { role: 'guest' };
  }

  const error = new Error('Wrong pin');
  error.status = 401;
  throw error;
}

module.exports = { login };

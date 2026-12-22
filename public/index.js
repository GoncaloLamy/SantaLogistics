let pin = '';

const loginSection = document.getElementById('login-section');
const appView = document.getElementById('app-view');
const pinDisplay = document.getElementById('pin-display');
const loginMessage = document.getElementById('login-message');

function setMessage(message, type = '') {
  loginMessage.textContent = message;
  loginMessage.className = type;
}

function applyRole(role) {
  sessionStorage.setItem('santaRole', role);
  sessionStorage.setItem('santaPin', pin);
  loginSection.hidden = true;
  appView.hidden = false;
  document.getElementById('role-message').textContent =
    role === 'admin' ? 'Admin view' : 'Guest view';
}

async function submitPin() {
  try {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin }),
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Login failed');
    }

    setMessage('');
    applyRole(result.role);
  } catch (error) {
    setMessage(error.message, 'error');
    pin = '';
    pinDisplay.textContent = '';
  }
}

document.getElementById('keypad').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;

  if (button.id === 'clear-pin') {
    pin = '';
  } else if (pin.length < 4) {
    pin += button.dataset.digit;
  }

  pinDisplay.textContent = pin.replace(/./g, '*');
  if (pin.length === 4) {
    submitPin();
  }
});

const storedRole = sessionStorage.getItem('santaRole');
const storedPin = sessionStorage.getItem('santaPin');
if (storedRole && storedPin) {
  pin = storedPin;
  applyRole(storedRole);
}

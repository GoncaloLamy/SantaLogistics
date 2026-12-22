const reservationForm = document.getElementById('reservation-form');
const orderSelect = document.getElementById('reservation-order');
const elfSelect = document.getElementById('reservation-elf');
const reservationMessage = document.getElementById('reservation-message');
const role = sessionStorage.getItem('santaRole');

if (role !== 'admin') {
  window.location.replace('/');
}

function setMessage(message, type = '') {
  reservationMessage.textContent = message;
  reservationMessage.className = type;
}

async function requestJson(url, options) {
  const headers = { ...(options && options.headers ? options.headers : {}) };
  headers['x-pin'] = sessionStorage.getItem('santaPin') || '';
  const response = await fetch(url, { ...options, headers });
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || `Request failed (${response.status})`);
  }

  return result;
}

function appendOption(select, value, label, disabled = false) {
  const option = document.createElement('option');
  option.value = value;
  option.textContent = label;
  option.disabled = disabled;
  select.append(option);
}

async function loadReservationOptions() {
  try {
    const [orders, elfs] = await Promise.all([
      requestJson('/api/orders'),
      requestJson('/api/elfs'),
    ]);

    orderSelect.replaceChildren();
    appendOption(orderSelect, '', 'Select a pending order');
    for (const order of orders) {
      if (order.status === 'pending') {
        appendOption(orderSelect, order.id, `${order.childName} — ${order.gift.name}`);
      }
    }
    const requestedOrderId = new URLSearchParams(window.location.search).get('orderId');
    if (requestedOrderId && orders.some(
      (order) => order.id === requestedOrderId && order.status === 'pending'
    )) {
      orderSelect.value = requestedOrderId;
    }

    elfSelect.replaceChildren();
    appendOption(elfSelect, '', 'Select an elf');
    for (const elf of elfs) {
      appendOption(
        elfSelect,
        elf.id,
        `${elf.name} (${elf.status})`,
        elf.status !== 'free'
      );
    }
  } catch (error) {
    setMessage(error.message, 'error');
  }
}

async function reserveOrder(event) {
  event.preventDefault();
  setMessage();

  const formData = new FormData(reservationForm);
  try {
    await requestJson('/api/reservations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: formData.get('orderId'),
        elfId: formData.get('elfId'),
      }),
    });

    reservationForm.reset();
    setMessage('Order reserved.', 'success');
    await loadReservationOptions();
  } catch (error) {
    setMessage(error.message, 'error');
  }
}

if (role === 'admin') {
  reservationForm.addEventListener('submit', reserveOrder);
  loadReservationOptions();
}

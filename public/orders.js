const orderForm = document.getElementById('order-form');
const role = sessionStorage.getItem('santaRole');
const pin = sessionStorage.getItem('santaPin');

if (!role || !pin) {
  window.location.replace('/');
}

document.getElementById('create-order-section').hidden = role !== 'admin';
const giftSelect = document.getElementById('gift-id');
const orderMessage = document.getElementById('order-message');
const orderColumns = {
  pending: document.getElementById('pending-orders'),
  reserved: document.getElementById('reserved-orders'),
  packed: document.getElementById('packed-orders'),
};

let gifts = [];
let orders = [];

function setMessage(message, type = '') {
  orderMessage.textContent = message;
  orderMessage.className = type;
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

function addOption(select, value, label, disabled = false) {
  const option = document.createElement('option');
  option.value = value;
  option.textContent = label;
  option.disabled = disabled;
  select.append(option);
}

function renderGiftOptions() {
  giftSelect.replaceChildren();
  addOption(giftSelect, '', 'Select a gift');

  for (const gift of gifts) {
    const stockLabel = role === 'admin' && gift.availableStock !== undefined
      ? ` (stock: ${gift.availableStock})`
      : '';
    addOption(
      giftSelect,
      gift.id,
      `${gift.name}${stockLabel}`,
      role === 'admin' && gift.availableStock < 1
    );
  }
}

function createOrderCard(order) {
  const card = document.createElement('article');
  card.className = 'order-card';

  const childName = document.createElement('h3');
  childName.textContent = order.childName;
  card.append(childName);

  const gift = document.createElement('p');
  gift.textContent = `Gift: ${order.gift.name}`;
  card.append(gift);

  if (role === 'admin' && order.status === 'pending') {
    const reserveButton = document.createElement('a');
    reserveButton.className = 'button-link';
    reserveButton.textContent = 'Reserve';
    reserveButton.href = `/reservations?orderId=${encodeURIComponent(order.id)}`;
    card.append(reserveButton);
  } else if (role === 'admin' && order.status === 'reserved') {
    const elf = document.createElement('p');
    elf.textContent = `Reserved by: ${order.elf ? order.elf.name : 'Unknown elf'}`;
    card.append(elf);

    const packButton = document.createElement('button');
    packButton.type = 'button';
    packButton.textContent = 'Pack';
    packButton.addEventListener('click', () => packOrder(order.id));
    card.append(packButton);
  }

  return card;
}

function renderBoard() {
  for (const column of Object.values(orderColumns)) {
    column.replaceChildren();
  }

  for (const order of orders) {
    const column = orderColumns[order.status];
    if (column) {
      column.append(createOrderCard(order));
    }
  }

}

async function loadBoard() {
  try {
    const [loadedGifts, loadedOrders] = await Promise.all([
      requestJson('/api/gifts'),
      requestJson('/api/orders'),
    ]);

    gifts = loadedGifts;
    orders = loadedOrders;
    renderGiftOptions();
    renderBoard();
  } catch (error) {
    setMessage(error.message, 'error');
  }
}

async function createOrder(event) {
  event.preventDefault();
  setMessage();

  const formData = new FormData(orderForm);
  try {
    await requestJson('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        childName: formData.get('childName'),
        giftId: formData.get('giftId'),
      }),
    });
    orderForm.reset();
    setMessage('Order created.', 'success');
    await loadBoard();
  } catch (error) {
    setMessage(error.message, 'error');
  }
}

async function packOrder(orderId) {
  setMessage();
  try {
    await requestJson(`/api/orders/${encodeURIComponent(orderId)}/pack`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'packed' }),
    });
    setMessage('Order packed.', 'success');
    await loadBoard();
  } catch (error) {
    setMessage(error.message, 'error');
  }
}

orderForm.addEventListener('submit', createOrder);
loadBoard();

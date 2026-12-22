const giftForm = document.getElementById('gift-form');
const giftList = document.getElementById('gift-list');
const formMessage = document.getElementById('form-message');
const role = sessionStorage.getItem('santaRole');
const pin = sessionStorage.getItem('santaPin');

if (!role || !pin) {
  window.location.replace('/');
}

const createGiftSection = document.getElementById('create-gift-section');
createGiftSection.hidden = role !== 'admin';

if (!giftForm || !giftList || !formMessage) {
  throw new Error('Gift page elements are missing');
}

function setMessage(message, type) {
  formMessage.textContent = message;
  formMessage.className = type;
}

async function loadGifts() {
  try {
    const response = await fetch('/api/gifts', {
      headers: { 'x-pin': pin || '' },
    });
    const gifts = await response.json();

    if (!response.ok) {
      const errorMessage =
        gifts && gifts.error ? gifts.error : 'Could not load gifts';
      setMessage(errorMessage, 'error');
      return;
    }

    giftList.replaceChildren();
    for (const gift of gifts) {
      const item = document.createElement('li');
      const name = document.createElement('strong');
      name.textContent = gift.name;

      const details = document.createElement('span');
      details.textContent = ` - ${gift.type} - Stock: ${gift.availableStock}`;
      if (gift.availableStock === 0) {
        details.textContent += ' - Out of stock';
      }

      item.append(name, details);
      giftList.append(item);
    }
  } catch (_error) {
    setMessage('Could not load gifts', 'error');
  }
}

async function createGift(event) {
  event.preventDefault();
  setMessage('', '');

  const formData = new FormData(giftForm);
  const gift = {
    name: formData.get('name'),
    type: formData.get('type'),
    availableStock: Number(formData.get('availableStock')),
  };

  try {
    const response = await fetch('/api/gifts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-pin': sessionStorage.getItem('santaPin') || '',
      },
      body: JSON.stringify(gift),
    });
    const result = await response.json();

    if (!response.ok) {
      const errorMessage =
        result && result.error ? result.error : 'Could not create gift';
      setMessage(errorMessage, 'error');
      return;
    }

    if (response.status === 201) {
      giftForm.reset();
      setMessage('Gift has been created.', 'success');
      await loadGifts();
    }
  } catch (_error) {
    setMessage('Could not create gift', 'error');
  }
}

giftForm.addEventListener('submit', createGift);
loadGifts();
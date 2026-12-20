import { describe, it, expect } from 'vitest';
import request from 'supertest';
import Gift from '../src/models/gift.js';
import Elf from '../src/models/elf.js';
import app from '../src/app.js';

describe('GET resources by id', () => {
  it('returns a gift and elf by id', async () => {
    const gift = await Gift.findOne({ type: 'toy' });
    const elf = await Elf.findOne({ name: 'Bernard' });

    const [giftResponse, elfResponse, singularGiftResponse] = await Promise.all([
      request(app).get(`/api/gifts/${gift.id}`),
      request(app).get(`/api/elfs/${elf.id}`),
      request(app).get(`/api/gift/${gift.id}`),
    ]);

    expect(giftResponse.status).toBe(200);
    expect(giftResponse.body.id).toBe(gift.id);
    expect(elfResponse.status).toBe(200);
    expect(elfResponse.body.id).toBe(elf.id);
    expect(singularGiftResponse.status).toBe(200);
  });

  it('returns 404 for ids that do not exist', async () => {
    const unknownId = '507f1f77bcf86cd799439011';

    const responses = await Promise.all([
      request(app).get(`/api/gifts/${unknownId}`),
      request(app).get(`/api/elfs/${unknownId}`),
      request(app).get(`/api/orders/${unknownId}`),
    ]);

    for (const response of responses) {
      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error');
    }
  });

  it('returns 400 for malformed ids', async () => {
    const responses = await Promise.all([
      request(app).get('/api/gifts/not-an-id'),
      request(app).get('/api/elfs/not-an-id'),
      request(app).get('/api/orders/not-an-id'),
    ]);

    for (const response of responses) {
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    }
  });
});

import { describe, it, expect } from 'vitest';
import request from 'supertest';
import Gift from '../src/models/gift.js';
import Order from '../src/models/order.js';
import app from '../src/app.js';
import mongoose from "mongoose";

describe('SantaLogistics orders API', () => {
  it('returns an empty array when there are no orders', async () => {
    await Order.deleteMany({});

    const res = await request(app).get('/api/orders');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('returns orders with their gift details and status', async () => {
    const gifts = await Gift.find().sort({ name: 1 });
    const orders = await Order.insertMany([
      { childName: 'Emma', giftId: gifts[0]._id },
      { childName: 'Oliver', giftId: gifts[1]._id, status: 'reserved' },
      { childName: 'Lucas', giftId: gifts[2]._id, status: 'packed' },
    ]);

    const [res, singleOrderRes] = await Promise.all([
      request(app).get('/api/orders'),
      request(app).get(`/api/orders/${orders[0].id}`),
    ]);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(3);
    expect(singleOrderRes.status).toBe(200);
    expect(singleOrderRes.body.id).toBe(orders[0].id);
    expect(singleOrderRes.body.gift.id).toBe(gifts[0].id);
    for (const order of res.body) {
      expect(order).toHaveProperty('id');
      expect(order).toHaveProperty('childName');
      expect(order.gift).toEqual(
        expect.objectContaining({ id: expect.any(String), name: expect.any(String) })
      );
      expect(['pending', 'reserved', 'packed']).toContain(order.status);
      expect(new Date(order.createdAt).toString()).not.toBe('Invalid Date');
    }

    await Order.deleteMany({});
  });
  it('defaults assignedTo to null and accepts an elf id', async () => {
    const giftId = new mongoose.Types.ObjectId();
    const elfId = new mongoose.Types.ObjectId();
    const order = new Order({ childName: 'Test', giftId });

    expect(order.assignedTo).toBeNull();

    order.assignedTo = elfId;
    await expect(order.validate()).resolves.toBeUndefined();
    expect(order.assignedTo.toString()).toBe(elfId.toString());
  });

  it('afviser reservation uden nisse-id', async () => {
    const res = await request(app)
      .post('/api/reservations')
      .send({ orderId: 'test-id' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeTruthy();
  });
});

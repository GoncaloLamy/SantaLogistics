import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';

describe('SantaLogistics elf API', () => {
  it('viser mindst tre elver med navn, id og status', async () => {
    const res = await request(app).get('/api/elfs');

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(3);

    for (const elf of res.body) {
      expect(elf).toHaveProperty('id');
      expect(elf).toHaveProperty('name');
      expect(['busy', 'free']).toContain(elf.status);
    }
  });
});

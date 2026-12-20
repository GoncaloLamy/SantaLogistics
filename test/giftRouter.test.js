import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';

describe('SantaLogistics API', () => {
    it('viser mindst tre gaver', async () => {
        // Arrange and Act
        const res = await request(app).get('/api/gifts');


        // Assert
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThanOrEqual(3);

    });
});


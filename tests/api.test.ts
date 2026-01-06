import request from 'supertest';
import app from '../src/app';

jest.mock('child_process', () => ({
  spawn: jest.fn(() => ({
    stdout: { on: jest.fn((event, cb) => cb('{"numTotalTests": 3, "numPassedTests": 2, "numFailedTests": 1}')) },
    stderr: { on: jest.fn() },
    on: jest.fn((event, cb) => cb(0))
  }))
}));

describe('API Tests', () => {
  it('GET /api/test-results should return 404 if no results', async () => {
    const res = await request(app).get('/api/test-results');
    expect(res.status).toBe(404);
  });

  it('GET /api/test-history should return empty array', async () => {
    const res = await request(app).get('/api/test-history');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('POST /api/run-tests should run tests', async () => {
    const res = await request(app).post('/api/run-tests');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.result).toHaveProperty('total');
  });
});
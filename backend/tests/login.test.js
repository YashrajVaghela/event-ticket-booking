const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const { startDatabase, clearDatabase, stopDatabase } = require('./helpers/database');

beforeAll(startDatabase);
afterEach(clearDatabase);
afterAll(stopDatabase);

const asha = { name: 'Asha', email: 'asha@example.com', password: 'secret123' };

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await request(app).post('/api/auth/register').send(asha);
  });

  it('gives a token for the right email and password', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: asha.email, password: asha.password });

    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe(asha.email);

    const tokenData = jwt.verify(response.body.token, process.env.JWT_SECRET);
    expect(tokenData.role).toBe('user');
  });

  it('rejects a wrong password', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: asha.email, password: 'wrong-password' });

    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Email or password is incorrect');
  });
});
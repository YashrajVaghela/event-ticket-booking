const request = require('supertest');
const app = require('../src/app');
const { startDatabase, clearDatabase, stopDatabase } = require('./helpers/database');

beforeAll(startDatabase);
afterEach(clearDatabase);
afterAll(stopDatabase);

describe('POST /api/auth/register', () => {
  it('creates a new user', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Asha', email: 'asha@example.com', password: 'secret123' });

    expect(response.status).toBe(201);
    expect(response.body.user.name).toBe('Asha');
    expect(response.body.user.email).toBe('asha@example.com');
    expect(response.body.user.role).toBe('user');
    expect(response.body.user.passwordHash).toBeUndefined();
  });

  it('rejects an email that is already registered', async () => {
    const user = { name: 'Asha', email: 'asha@example.com', password: 'secret123' };
    await request(app).post('/api/auth/register').send(user);

    const response = await request(app).post('/api/auth/register').send(user);

    expect(response.status).toBe(409);
    expect(response.body.message).toBe('Email is already registered');
  });

  it('rejects a request with missing fields', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ email: 'asha@example.com' });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Name, email and password are required');
  });
});
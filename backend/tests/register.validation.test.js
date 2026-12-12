const request = require('supertest');
const app = require('../src/app');
const { startDatabase, clearDatabase, stopDatabase } = require('./helpers/database');

beforeAll(startDatabase);
afterEach(clearDatabase);
afterAll(stopDatabase);

// Send POST /api/auth/register with a good user, changed by "changes".
function register(changes) {
  const user = { name: 'Asha', email: 'asha@example.com', password: 'secret123', ...changes };
  return request(app).post('/api/auth/register').send(user);
}

describe('register: stricter checks', () => {
  it('rejects an email that is not valid', async () => {
    const response = await register({ email: 'asha-at-example' });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Email is not valid');
  });

  it('rejects a password shorter than 6 characters', async () => {
    const response = await register({ password: '123' });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Password must be at least 6 characters');
  });

  it('treats a name of only spaces as missing', async () => {
    const response = await register({ name: '   ' });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Name, email and password are required');
  });

  it('rejects a name or email that is not text', async () => {
    const response = await register({ name: 12345 });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Name, email and password must be text');
  });

  it('sees the same email in capitals as already registered', async () => {
    await register({});

    const response = await register({ email: '  ASHA@example.com ' });

    expect(response.status).toBe(409);
  });
});

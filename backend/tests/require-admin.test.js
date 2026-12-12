const express = require('express');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const authenticate = require('../src/middleware/authenticate');
const requireAdmin = require('../src/middleware/require-admin');
const errorHandler = require('../src/middleware/error-handler');

// A tiny app only for this test: one admin-only route.
const app = express();
app.get('/admin-only', authenticate, requireAdmin, (req, res) => {
  res.json({ ok: true });
});
app.use(errorHandler);

function tokenFor(role) {
  return jwt.sign({ id: 'user-1', role }, process.env.JWT_SECRET);
}

describe('requireAdmin middleware', () => {
  it('lets an admin through', async () => {
    const response = await request(app)
      .get('/admin-only')
      .set('Authorization', `Bearer ${tokenFor('admin')}`);

    expect(response.status).toBe(200);
  });

  it('rejects a normal user with 403', async () => {
    const response = await request(app)
      .get('/admin-only')
      .set('Authorization', `Bearer ${tokenFor('user')}`);

    expect(response.status).toBe(403);
    expect(response.body.message).toBe('Only an admin can do this');
  });
});
const request = require('supertest');
const app = require('../../src/app');
const { tokenFor } = require('./tokens');

// Send POST /api/events as an admin.
function postEvent(details) {
  return request(app)
    .post('/api/events')
    .set('Authorization', 'Bearer ' + tokenFor('admin'))
    .send(details);
}

// Send PUT /api/events/:id as an admin.
function putEvent(id, changes) {
  return request(app)
    .put('/api/events/' + id)
    .set('Authorization', 'Bearer ' + tokenFor('admin'))
    .send(changes);
}

module.exports = { postEvent, putEvent };

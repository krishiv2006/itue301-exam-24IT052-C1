import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { describe, test } from 'node:test';
import { authorize } from '../middleware/authorize.js';
import { requestLogger } from '../middleware/requestLogger.js';
import { validateParcel } from '../middleware/validateParcel.js';

describe('middleware', () => {
test('requestLogger logs method, path, status and duration on finish', async () => {
  const lines = [];
  const original = console.log;
  console.log = (line) => lines.push(line);

  const req = { method: 'GET', originalUrl: '/api/v1/hubs' };
  const res = new EventEmitter();
  let nextCalled = false;

  requestLogger(req, res, () => {
    nextCalled = true;
  });
  res.statusCode = 200;
  res.emit('finish');
  console.log = original;

  assert.equal(nextCalled, true);
  assert.match(lines[0], /^GET \/api\/v1\/hubs 200 \d+ms$/);
});

test('authorize blocks roles that are not allowed', () => {
  const middleware = authorize('agent');
  const req = { user: { id: '1', role: 'customer' } };
  let error;
  middleware(req, {}, (err) => {
    error = err;
  });
  assert.equal(error.statusCode, 403);
});

test('validateParcel rejects invalid weight before controllers run', () => {
  const req = {
    body: {
      originHubId: 'hub-mumbai',
      destinationCity: 'Pune',
      weightKg: 40,
      serviceType: 'standard',
    },
  };
  let error;
  validateParcel(req, {}, (err) => {
    error = err;
  });
  assert.equal(error.statusCode, 400);
  assert.match(error.message, /weightKg/);
});
});

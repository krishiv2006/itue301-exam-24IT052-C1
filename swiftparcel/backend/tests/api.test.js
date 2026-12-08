import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { signToken } from '../config/jwt.js';
import { HUBS_CACHE_KEY, hubCache } from '../config/cache.js';
import { PARCEL_BOOKED, parcelEvents } from '../events/parcelEvents.js';
import {
  createAgent,
  decodeToken,
  findHubByCity,
  jsonRequest,
  registerCustomer,
  startServer,
} from './helpers.js';

describe('SwiftParcel API', () => {
let ctx;

before(async () => {
  ctx = await startServer();
}, { timeout: 120000 });

after(async () => {
  if (ctx?.close) {
    await ctx.close();
  }
});

test('POST /api/v1/auth/register creates a customer and hides the password hash', async () => {
  const { status, payload } = await registerCustomer(ctx.url, {
    email: 'customer@example.com',
    role: 'agent',
  });

  assert.equal(status, 201);
  assert.equal(payload.success, true);
  assert.equal(payload.data.customer.role, 'customer');
  assert.equal(payload.data.role, 'customer');
  assert.ok(payload.data.token);
  assert.equal(payload.data.customer.password, undefined);
  assert.equal(payload.data.customer.passwordHash, undefined);
  assert.equal(JSON.stringify(payload).includes('passwordHash'), false);
  assert.equal(JSON.stringify(payload).includes('"password"'), false);

  const decoded = decodeToken(payload.data.token);
  assert.equal(decoded.role, 'customer');
  assert.ok(decoded.id);
  assert.equal(decoded.exp - decoded.iat, 3600);
});

test('POST /api/v1/auth/register returns 409 for duplicate email', async () => {
  const { status, payload } = await registerCustomer(ctx.url, {
    email: 'customer@example.com',
  });
  assert.equal(status, 409);
  assert.equal(payload.success, false);
});

test('POST /api/v1/auth/login returns a JWT and rejects bad passwords', async () => {
  const ok = await jsonRequest(ctx.url, '/api/v1/auth/login', {
    method: 'POST',
    body: { email: 'customer@example.com', password: 'Secret123' },
  });
  assert.equal(ok.status, 200);
  assert.ok(ok.payload.data.token);
  assert.equal(ok.payload.data.customer.password, undefined);

  const bad = await jsonRequest(ctx.url, '/api/v1/auth/login', {
    method: 'POST',
    body: { email: 'customer@example.com', password: 'wrong' },
  });
  assert.equal(bad.status, 401);
});

test('unknown routes return a structured 404', async () => {
  const { status, payload } = await jsonRequest(ctx.url, '/api/v1/missing');
  assert.equal(status, 404);
  assert.equal(payload.success, false);
  assert.match(payload.message, /Route not found/);
});

test('GET /api/v1/hubs lists seeded hubs including a closed hub', async () => {
  const miss = await jsonRequest(ctx.url, '/api/v1/hubs');
  assert.equal(miss.status, 200);
  assert.equal(miss.headers.get('x-cache'), 'MISS');
  assert.ok(Array.isArray(miss.payload.data));
  assert.ok(miss.payload.data.length >= 3);
  assert.ok(miss.payload.data.some((hub) => hub.isOperational === false));

  const hit = await jsonRequest(ctx.url, '/api/v1/hubs');
  assert.equal(hit.headers.get('x-cache'), 'HIT');
  assert.deepEqual(hit.payload.data, miss.payload.data);

  const originalNow = Date.now;
  const expiredAt = originalNow() + 60001;
  let expired;
  Date.now = () => expiredAt;
  try {
    expired = await jsonRequest(ctx.url, '/api/v1/hubs');
  } finally {
    Date.now = originalNow;
    hubCache.del(HUBS_CACHE_KEY);
  }
  assert.equal(expired.headers.get('x-cache'), 'MISS');
});

test('protected parcel routes require a Bearer token', async () => {
  const { status, payload } = await jsonRequest(ctx.url, '/api/v1/parcels/my');
  assert.equal(status, 401);
  assert.equal(payload.success, false);
});

test('customers can book, list, and cancel parcels', async () => {
  const mumbai = await findHubByCity('Mumbai');
  const { payload: auth } = await registerCustomer(ctx.url, {
    email: 'booker@example.com',
  });
  const token = auth.data.token;

  const invalid = await jsonRequest(ctx.url, '/api/v1/parcels', {
    method: 'POST',
    token,
    body: { originHubId: mumbai.id, destinationCity: 'Delhi', weightKg: 2 },
  });
  assert.equal(invalid.status, 400);

  const logs = [];
  const originalLog = console.log;
  console.log = (...args) => logs.push(args.join(' '));
  let created;
  let notification;
  try {
    const notificationPromise = new Promise((resolve) => {
      parcelEvents.once(PARCEL_BOOKED, resolve);
    });
    const requestStartedAt = performance.now();
    created = await jsonRequest(ctx.url, '/api/v1/parcels', {
      method: 'POST',
      token,
      body: {
        originHubId: mumbai.id,
        destinationCity: 'Delhi',
        weightKg: 2,
        serviceType: 'express',
        charge: 1,
      },
    });
    notification = await notificationPromise;

    assert.ok(performance.now() - requestStartedAt < 2000);
    assert.equal(logs.some((line) => line.startsWith('[NOTIFY] start ')), true);
    assert.equal(logs.some((line) => line.startsWith('[NOTIFY] done ')), false);
    assert.equal(notification.trackingId, created.payload.data.trackingId);
    assert.equal(notification.destinationCity, 'Delhi');
    assert.equal(notification.customerEmail, auth.data.customer.email);

    await new Promise((resolve) => setTimeout(resolve, 2100));
  } finally {
    console.log = originalLog;
  }

  assert.ok(logs.some((line) => /^\[NOTIFY\] start \d{4}-\d\d-\d\dT/.test(line)));
  assert.ok(logs.some((line) => /^\[NOTIFY\] done \d{4}-\d\d-\d\dT/.test(line)));
  const postLogIndex = logs.findIndex((line) => line.startsWith('POST /api/v1/parcels 201 '));
  const notificationDoneIndex = logs.findIndex((line) => line.startsWith('[NOTIFY] done '));
  assert.ok(postLogIndex >= 0);
  assert.ok(notificationDoneIndex > postLogIndex);

  assert.equal(created.status, 201);
  assert.match(created.payload.data.trackingId, /^SP/);
  assert.equal(created.payload.data.charge, 135);
  assert.equal(created.payload.data.status, 'booked');

  const mine = await jsonRequest(ctx.url, '/api/v1/parcels/my', { token });
  assert.equal(mine.status, 200);
  assert.equal(mine.payload.data.length, 1);
  assert.equal(mine.payload.data[0].originHubId.name, 'Mumbai Hub');
  assert.equal(mine.payload.data[0].originHubId.city, 'Mumbai');

  const cancelled = await jsonRequest(
    ctx.url,
    `/api/v1/parcels/${created.payload.data.trackingId}/cancel`,
    { method: 'PATCH', token }
  );
  assert.equal(cancelled.status, 200);
  assert.equal(cancelled.payload.data.status, 'cancelled');

  const again = await jsonRequest(
    ctx.url,
    `/api/v1/parcels/${created.payload.data.id}/cancel`,
    { method: 'PATCH', token }
  );
  assert.equal(again.status, 400);
});

test('rejects nonexistent or closed origin hubs and skipped status jumps', async () => {
  const nashik = await findHubByCity('Nashik');
  const pune = await findHubByCity('Pune');
  const { payload: auth } = await registerCustomer(ctx.url, {
    email: 'rules@example.com',
  });
  const token = auth.data.token;

  const closed = await jsonRequest(ctx.url, '/api/v1/parcels', {
    method: 'POST',
    token,
    body: {
      originHubId: nashik.id,
      destinationCity: 'Goa',
      weightKg: 1,
      serviceType: 'standard',
    },
  });
  assert.equal(closed.status, 400);
  assert.match(closed.payload.message, /not operational/i);

  const missing = await jsonRequest(ctx.url, '/api/v1/parcels', {
    method: 'POST',
    token,
    body: {
      originHubId: '64b0f2c2a1b2c3d4e5f60789',
      destinationCity: 'Goa',
      weightKg: 1,
      serviceType: 'standard',
    },
  });
  assert.equal(missing.status, 400);

  const booked = await jsonRequest(ctx.url, '/api/v1/parcels', {
    method: 'POST',
    token,
    body: {
      originHubId: pune.id,
      destinationCity: 'Surat',
      weightKg: 1,
      serviceType: 'standard',
    },
  });
  assert.equal(booked.status, 201);

  const { user, password } = await createAgent();
  const login = await jsonRequest(ctx.url, '/api/v1/auth/login', {
    method: 'POST',
    body: { email: user.email, password },
  });
  const agentToken = login.payload.data.token;

  const skipped = await jsonRequest(
    ctx.url,
    `/api/v1/parcels/${booked.payload.data.id}/status`,
    { method: 'PATCH', token: agentToken, body: { status: 'delivered' } }
  );
  assert.equal(skipped.status, 400);
});

test('agents can update hubs and parcel status; customers cannot', async () => {
  const pune = await findHubByCity('Pune');
  const { payload: customerAuth } = await registerCustomer(ctx.url, {
    email: 'not-agent@example.com',
  });
  const customerToken = customerAuth.data.token;
  const booked = await jsonRequest(ctx.url, '/api/v1/parcels', {
    method: 'POST',
    token: customerToken,
    body: {
      originHubId: pune.id,
      destinationCity: 'Surat',
      weightKg: 1,
      serviceType: 'standard',
    },
  });

  const deniedHub = await jsonRequest(ctx.url, `/api/v1/hubs/${pune.id}`, {
    method: 'PATCH',
    token: customerToken,
    body: { isOperational: false },
  });
  assert.equal(deniedHub.status, 403);

  const { user, password } = await createAgent();
  const login = await jsonRequest(ctx.url, '/api/v1/auth/login', {
    method: 'POST',
    body: { email: user.email, password },
  });
  const agentToken = login.payload.data.token;
  const agentJwt = decodeToken(agentToken);
  assert.equal(agentJwt.role, 'agent');
  assert.equal(agentJwt.id, user.id);

  await jsonRequest(ctx.url, '/api/v1/hubs');
  const primed = await jsonRequest(ctx.url, '/api/v1/hubs');
  assert.equal(primed.headers.get('x-cache'), 'HIT');

  const hub = await jsonRequest(ctx.url, `/api/v1/hubs/${pune.id}`, {
    method: 'PATCH',
    token: agentToken,
    body: { isOperational: false },
  });
  assert.equal(hub.status, 200);
  assert.equal(hub.payload.data.isOperational, false);

  const refreshed = await jsonRequest(ctx.url, '/api/v1/hubs');
  assert.equal(refreshed.headers.get('x-cache'), 'MISS');
  assert.equal(
    refreshed.payload.data.find((item) => item.id === pune.id).isOperational,
    false
  );

  const invalidId = await jsonRequest(ctx.url, '/api/v1/hubs/not-an-object-id', {
    method: 'PATCH',
    token: agentToken,
    body: { isOperational: true },
  });
  assert.equal(invalidId.status, 400);

  const deniedStatus = await jsonRequest(
    ctx.url,
    `/api/v1/parcels/${booked.payload.data.id}/status`,
    { method: 'PATCH', token: customerToken, body: { status: 'in-transit' } }
  );
  assert.equal(deniedStatus.status, 403);

  const updated = await jsonRequest(
    ctx.url,
    `/api/v1/parcels/${booked.payload.data.id}/status`,
    { method: 'PATCH', token: agentToken, body: { status: 'in-transit' } }
  );
  assert.equal(updated.status, 200);
  assert.equal(updated.payload.data.status, 'in-transit');

  const forged = signToken({ id: '64b0f2c2a1b2c3d4e5f60789', role: 'agent' });
  const invalidUser = await jsonRequest(ctx.url, `/api/v1/hubs/${pune.id}`, {
    method: 'PATCH',
    token: forged,
    body: { isOperational: true },
  });
  assert.equal(invalidUser.status, 401);
});
});

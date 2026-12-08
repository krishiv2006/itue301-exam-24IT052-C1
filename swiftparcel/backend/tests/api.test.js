import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { signToken } from '../config/jwt.js';
import {
  createAgent,
  decodeToken,
  jsonRequest,
  registerCustomer,
  startServer,
} from './helpers.js';

let ctx;

before(async () => {
  ctx = await startServer();
});

after(async () => {
  await ctx.close();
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
  assert.equal(ok.payload.data.customer.passwordHash, undefined);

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

test('GET /api/v1/hubs lists hubs', async () => {
  const { status, payload } = await jsonRequest(ctx.url, '/api/v1/hubs');
  assert.equal(status, 200);
  assert.ok(Array.isArray(payload.data));
  assert.ok(payload.data.length >= 3);
});

test('protected parcel routes require a Bearer token', async () => {
  const { status, payload } = await jsonRequest(ctx.url, '/api/v1/parcels/my');
  assert.equal(status, 401);
  assert.equal(payload.success, false);
});

test('customers can book, list, and cancel parcels', async () => {
  const { payload: auth } = await registerCustomer(ctx.url, {
    email: 'booker@example.com',
  });
  const token = auth.data.token;

  const invalid = await jsonRequest(ctx.url, '/api/v1/parcels', {
    method: 'POST',
    token,
    body: { originHubId: 'hub-mumbai', destinationCity: 'Delhi', weightKg: 2 },
  });
  assert.equal(invalid.status, 400);

  const created = await jsonRequest(ctx.url, '/api/v1/parcels', {
    method: 'POST',
    token,
    body: {
      originHubId: 'hub-mumbai',
      destinationCity: 'Delhi',
      weightKg: 2,
      serviceType: 'express',
      charge: 1,
    },
  });
  assert.equal(created.status, 201);
  assert.match(created.payload.data.trackingId, /^SP/);
  assert.equal(created.payload.data.charge, 135);
  assert.equal(created.payload.data.status, 'booked');

  const mine = await jsonRequest(ctx.url, '/api/v1/parcels/my', { token });
  assert.equal(mine.status, 200);
  assert.equal(mine.payload.data.length, 1);
  assert.equal(mine.payload.data[0].originHubId.name, 'Mumbai Hub');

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

test('agents can update hubs and parcel status; customers cannot', async () => {
  const { payload: customerAuth } = await registerCustomer(ctx.url, {
    email: 'not-agent@example.com',
  });
  const customerToken = customerAuth.data.token;
  const booked = await jsonRequest(ctx.url, '/api/v1/parcels', {
    method: 'POST',
    token: customerToken,
    body: {
      originHubId: 'hub-pune',
      destinationCity: 'Surat',
      weightKg: 1,
      serviceType: 'standard',
    },
  });

  const deniedHub = await jsonRequest(ctx.url, '/api/v1/hubs/hub-pune', {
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

  const hub = await jsonRequest(ctx.url, '/api/v1/hubs/hub-pune', {
    method: 'PATCH',
    token: agentToken,
    body: { isOperational: false },
  });
  assert.equal(hub.status, 200);
  assert.equal(hub.payload.data.isOperational, false);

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

  const forged = signToken({ id: 'missing-user', role: 'agent' });
  const invalidUser = await jsonRequest(ctx.url, '/api/v1/hubs/hub-pune', {
    method: 'PATCH',
    token: forged,
    body: { isOperational: true },
  });
  assert.equal(invalidUser.status, 401);
});

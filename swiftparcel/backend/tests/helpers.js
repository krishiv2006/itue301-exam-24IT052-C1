import bcrypt from 'bcrypt';
import { createServer } from 'node:http';
import jwt from 'jsonwebtoken';
import app from '../app.js';
import { env } from '../config/env.js';
import { store } from '../models/store.js';

export function decodeToken(token) {
  return jwt.verify(token, env.jwtSecret);
}

export async function startServer() {
  store.reset();
  const server = createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  return {
    server,
    url: `http://127.0.0.1:${port}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

export async function jsonRequest(baseUrl, path, { method = 'GET', token, body } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const payload = await response.json();
  return { status: response.status, payload };
}

export async function registerCustomer(baseUrl, overrides = {}) {
  const body = {
    name: 'Riya Shah',
    email: `riya-${Date.now()}@example.com`,
    password: 'Secret123',
    phone: '9876543210',
    ...overrides,
  };
  const result = await jsonRequest(baseUrl, '/api/v1/auth/register', {
    method: 'POST',
    body,
  });
  return { ...result, body };
}

export async function createAgent() {
  const password = 'AgentPass123';
  const user = store.createUser({
    name: 'Depot Agent',
    email: `agent-${Date.now()}@swiftparcel.local`,
    passwordHash: await bcrypt.hash(password, 10),
    role: 'agent',
  });
  return { user, password };
}

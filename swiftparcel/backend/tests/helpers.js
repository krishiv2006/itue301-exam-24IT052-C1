import bcrypt from 'bcrypt';
import { createServer } from 'node:http';
import jwt from 'jsonwebtoken';
import app from '../app.js';
import { connectDb, resetExamCollections } from '../config/db.js';
import { env } from '../config/env.js';
import { seedHubs } from '../config/seed.js';
import Customer from '../models/Customer.js';
import Hub from '../models/Hub.js';
import { registerNotificationListener } from '../listeners/notificationListener.js';

export function decodeToken(token) {
  return jwt.verify(token, env.jwtSecret);
}

export async function startServer() {
  registerNotificationListener();
  await connectDb();
  await resetExamCollections();
  await seedHubs({ force: true });
  const server = createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  return {
    server,
    url: `http://127.0.0.1:${port}`,
    close: async () => {
      await new Promise((resolve) => server.close(resolve));
    },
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
  return { status: response.status, payload, headers: response.headers };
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
  const user = await Customer.create({
    name: 'Depot Agent',
    email: `agent-${Date.now()}@swiftparcel.local`,
    password: await bcrypt.hash(password, 10),
    role: 'agent',
  });
  return { user, password };
}

export async function findHubByCity(city) {
  return Hub.findOne({ city });
}

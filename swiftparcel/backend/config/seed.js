import bcrypt from 'bcrypt';
import { env } from './env.js';
import Customer from '../models/Customer.js';
import Hub from '../models/Hub.js';

const DEFAULT_HUBS = [
  { name: 'Mumbai Hub', city: 'Mumbai', pincode: '400001', isOperational: true },
  { name: 'Pune Hub', city: 'Pune', pincode: '411001', isOperational: true },
  { name: 'Nashik Hub', city: 'Nashik', pincode: '422001', isOperational: false },
];

export async function seedHubs({ force = false } = {}) {
  const count = await Hub.countDocuments();
  if (count > 0 && !force) {
    return Hub.find();
  }
  if (force) {
    await Hub.deleteMany({});
  }
  await Hub.insertMany(DEFAULT_HUBS);
  return Hub.find();
}

export async function seedAgent() {
  if (!env.agentEmail || !env.agentPassword) {
    return null;
  }

  const email = env.agentEmail.toLowerCase();
  const existing = await Customer.findOne({ email });
  if (existing) {
    if (existing.role !== 'agent') {
      existing.role = 'agent';
      await existing.save();
    }
    return existing;
  }

  return Customer.create({
    name: env.agentName || 'Depot Agent',
    email,
    password: await bcrypt.hash(env.agentPassword, 10),
    phone: env.agentPhone || '',
    role: 'agent',
  });
}

export async function seedDatabase(options) {
  const hubs = await seedHubs(options);
  const agent = await seedAgent();
  return { hubs, agent };
}

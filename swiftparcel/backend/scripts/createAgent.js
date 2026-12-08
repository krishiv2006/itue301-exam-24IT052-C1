import { connectDb, disconnectDb } from '../config/db.js';
import { seedAgent } from '../config/seed.js';
import { env } from '../config/env.js';

if (!env.agentEmail || !env.agentPassword) {
  console.error('Set AGENT_EMAIL and AGENT_PASSWORD in backend/.env before creating an agent.');
  process.exit(1);
}

await connectDb();
const agent = await seedAgent();
console.log(`Agent ready: ${agent.email} (${agent.id})`);
await disconnectDb();

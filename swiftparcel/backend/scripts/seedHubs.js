import mongoose from 'mongoose';
import { connectDb, disconnectDb } from '../config/db.js';
import { seedDatabase } from '../config/seed.js';

const force = process.argv.includes('--force');

await connectDb();
const { hubs, agent } = await seedDatabase({ force });
console.log(`MongoDB database: ${mongoose.connection.name}`);
console.log(`Hubs (${hubs.length}):`);
for (const hub of hubs) {
  console.log(
    `- ${hub.name} | ${hub.city} | ${hub.pincode} | operational=${hub.isOperational}`
  );
}
if (agent) {
  console.log(`Agent: ${agent.email}`);
} else {
  console.log('Agent not created (set AGENT_EMAIL and AGENT_PASSWORD to seed one).');
}
await disconnectDb();

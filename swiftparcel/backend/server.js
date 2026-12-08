import mongoose from 'mongoose';
import app from './app.js';
import { connectDb } from './config/db.js';
import { env } from './config/env.js';
import { seedDatabase } from './config/seed.js';

async function start() {
  await connectDb();
  await seedDatabase();
  app.listen(env.port, () => {
    console.log(`SwiftParcel API listening on port ${env.port}`);
    console.log(`MongoDB: ${mongoose.connection.name}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server', err);
  process.exit(1);
});

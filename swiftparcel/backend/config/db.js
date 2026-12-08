import mongoose from 'mongoose';
import Customer from '../models/Customer.js';
import Hub from '../models/Hub.js';
import Parcel from '../models/Parcel.js';
import { env } from './env.js';

export async function connectDb() {
  if (!env.mongoUri) {
    throw new Error(
      'MONGODB_URI is not set. Copy backend/.env.example to backend/.env and add your Atlas connection string.'
    );
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  mongoose.set('strictQuery', true);

  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      await mongoose.connect(env.mongoUri, {
        serverSelectionTimeoutMS: 20000,
        maxPoolSize: 10,
        family: 4,
        autoSelectFamily: false,
      });
      return mongoose.connection;
    } catch (err) {
      lastError = err;
      await mongoose.disconnect().catch(() => {});
      if (attempt < 3) {
        await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
      }
    }
  }
  throw lastError;
}

export async function disconnectDb() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

export async function resetExamCollections() {
  await Promise.all([
    Customer.deleteMany({}),
    Hub.deleteMany({}),
    Parcel.deleteMany({}),
  ]);
}

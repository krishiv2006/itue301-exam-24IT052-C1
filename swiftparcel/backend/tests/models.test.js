import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { connectDb, disconnectDb } from '../config/db.js';
import Customer from '../models/Customer.js';
import Hub from '../models/Hub.js';
import Parcel from '../models/Parcel.js';

describe('Mongoose models', () => {
before(async () => {
  await connectDb();
  await Customer.deleteMany({ email: /@example.com$/i });
}, { timeout: 120000 });

after(async () => {
  await disconnectDb();
});

test('Customer uses collection Customer and hides password by default', async () => {
  assert.equal(Customer.collection.collectionName, 'Customer');
  const created = await Customer.create({
    name: 'Asha',
    email: 'ASHA@Example.com',
    password: 'hashed-secret',
    role: 'customer',
  });
  assert.equal(created.email, 'asha@example.com');
  const listed = await Customer.findById(created.id);
  assert.equal(listed.password, undefined);
  const withPassword = await Customer.findById(created.id).select('+password');
  assert.equal(withPassword.password, 'hashed-secret');
});

test('Hub requires a six-digit pincode and Parcel has the compound index', async () => {
  assert.equal(Hub.collection.collectionName, 'Hub');
  assert.equal(Parcel.collection.collectionName, 'Parcel');

  await assert.rejects(
    () =>
      Hub.create({
        name: 'Bad Hub',
        city: 'Goa',
        pincode: '40001',
      }),
    /pincode/
  );

  const indexes = await Parcel.syncIndexes();
  void indexes;
  const indexList = await Parcel.collection.indexes();
  const compound = indexList.find(
    (item) => item.key.customerId === 1 && item.key.createdAt === -1
  );
  assert.ok(compound);
});
});

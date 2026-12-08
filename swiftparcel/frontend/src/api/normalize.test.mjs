import assert from 'node:assert/strict';
import { normalizeAuth, normalizeParcel, unwrapList, unwrapParcel } from './normalize.js';

assert.deepEqual(
  unwrapList({ data: [{ trackingId: 'SP1' }] }).map((p) => p.trackingId),
  ['SP1']
);
assert.equal(unwrapParcel({ parcel: { trackingId: 'SP9' } }).trackingId, 'SP9');

const parcel = normalizeParcel({
  data: {
    _id: 'abc',
    trackingId: 'SP1001',
    destinationCity: 'Pune',
    weightKg: 2,
    serviceType: 'express',
    status: 'booked',
    charge: 135,
  },
});
assert.equal(parcel.id, 'abc');
assert.equal(parcel.trackingId, 'SP1001');
assert.equal(parcel.charge, 135);

const auth = normalizeAuth({
  token: 'jwt',
  customer: { name: 'Asha', email: 'a@x.com', role: 'customer' },
});
assert.equal(auth.token, 'jwt');
assert.equal(auth.role, 'customer');
assert.equal(auth.customer.email, 'a@x.com');
console.log('normalize tests passed');

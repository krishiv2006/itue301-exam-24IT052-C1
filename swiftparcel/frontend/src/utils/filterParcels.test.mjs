import assert from 'node:assert/strict';
import { filterParcelsByStatus } from './filterParcels.js';

const parcels = [
  { trackingId: 'SP1', status: 'booked' },
  { trackingId: 'SP2', status: 'delivered' },
  { trackingId: 'SP3', status: 'booked' },
];

assert.equal(filterParcelsByStatus(parcels, 'all').length, 3);
assert.equal(filterParcelsByStatus(parcels, 'booked').length, 2);
assert.equal(filterParcelsByStatus(parcels, 'cancelled').length, 0);
assert.equal(filterParcelsByStatus(parcels, 'delivered')[0].trackingId, 'SP2');
console.log('filterParcels tests passed');

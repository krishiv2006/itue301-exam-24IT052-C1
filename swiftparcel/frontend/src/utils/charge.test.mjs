import { calculateCharge } from './charge.js';
import assert from 'node:assert/strict';

assert.equal(calculateCharge(1, 'standard'), 70);
assert.equal(calculateCharge(2.5, 'standard'), 100);
assert.equal(calculateCharge(2, 'express'), 135);
assert.equal(calculateCharge(1.1, 'standard'), 72);
assert.equal(calculateCharge(0, 'standard'), 0);
console.log('charge tests passed');

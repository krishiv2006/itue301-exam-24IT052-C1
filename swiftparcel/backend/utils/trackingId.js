import { randomBytes } from 'node:crypto';

export function createTrackingId() {
  return `SP${randomBytes(4).toString('hex').toUpperCase()}`;
}

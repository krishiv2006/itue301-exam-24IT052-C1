import { EventEmitter } from 'node:events';

export const PARCEL_BOOKED = 'parcel-booked';

class ParcelEventEmitter extends EventEmitter {}

export const parcelEvents = new ParcelEventEmitter();
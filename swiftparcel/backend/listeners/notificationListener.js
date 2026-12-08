import { PARCEL_BOOKED, parcelEvents } from '../events/parcelEvents.js';

const NOTIFICATION_DELAY_MS = 2000;
let registered = false;

export function registerNotificationListener() {
  if (registered) return;
  registered = true;

  parcelEvents.on(PARCEL_BOOKED, async (notification) => {
    try {
      if (!notification) {
        throw new Error('Parcel notification details are missing');
      }

      console.log(`[NOTIFY] start ${new Date().toISOString()}`);
      await new Promise((resolve) => setTimeout(resolve, NOTIFICATION_DELAY_MS));
      console.log(`[NOTIFY] done ${new Date().toISOString()}`);
    } catch (error) {
      console.error(`[NOTIFY] error ${new Date().toISOString()}`, error);
    }
  });
}
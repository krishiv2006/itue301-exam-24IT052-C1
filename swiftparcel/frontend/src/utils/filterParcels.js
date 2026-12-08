export const PARCEL_STATUSES = [
  'all',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

export function filterParcelsByStatus(parcels, status) {
  if (!status || status === 'all') return parcels;
  return parcels.filter((parcel) => parcel.status === status);
}

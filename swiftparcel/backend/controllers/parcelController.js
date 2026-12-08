import { AppError } from '../middleware/errorHandler.js';
import { store } from '../models/store.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { calculateCharge } from '../utils/charge.js';
import { createTrackingId } from '../utils/trackingId.js';

const STATUSES = new Set([
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
]);

function withHub(parcel) {
  const hub = store.findHubById(parcel.originHubId);
  return {
    ...parcel,
    _id: parcel.id,
    originHubId: hub
      ? { _id: hub.id, id: hub.id, name: hub.name, city: hub.city }
      : parcel.originHubId,
  };
}

export const createParcel = asyncHandler(async (req, res) => {
  const hub = store.findHubById(req.body.originHubId);
  if (!hub) {
    throw new AppError('Origin hub not found', 400);
  }

  const charge = calculateCharge(req.body.weightKg, req.body.serviceType);
  const parcel = store.createParcel({
    trackingId: createTrackingId(),
    customerId: req.user.id,
    originHubId: hub.id,
    destinationCity: req.body.destinationCity,
    weightKg: req.body.weightKg,
    serviceType: req.body.serviceType,
    charge,
    status: 'booked',
  });

  res.status(201).json({ success: true, data: withHub(parcel) });
});

export const getMyParcels = asyncHandler(async (req, res) => {
  const parcels = store.listParcelsByCustomer(req.user.id).map(withHub);
  res.status(200).json({ success: true, data: parcels });
});

export const cancelParcel = asyncHandler(async (req, res) => {
  const parcel = store.findParcelById(req.params.id);
  if (!parcel) {
    throw new AppError('Parcel not found', 404);
  }
  if (parcel.customerId !== req.user.id) {
    throw new AppError('You do not have permission to perform this action', 403);
  }
  if (parcel.status !== 'booked') {
    throw new AppError('Only booked parcels can be cancelled', 400);
  }

  const saved = store.updateParcel(parcel.id, { status: 'cancelled' });
  res.status(200).json({ success: true, data: withHub(saved) });
});

export const updateParcelStatus = asyncHandler(async (req, res) => {
  const { status } = req.body || {};
  if (!STATUSES.has(status)) {
    throw new AppError('Invalid parcel status', 400);
  }

  const parcel = store.findParcelById(req.params.id);
  if (!parcel) {
    throw new AppError('Parcel not found', 404);
  }

  const saved = store.updateParcel(parcel.id, { status });
  res.status(200).json({ success: true, data: withHub(saved) });
});

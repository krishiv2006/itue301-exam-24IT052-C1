import mongoose from 'mongoose';
import { PARCEL_BOOKED, parcelEvents } from '../events/parcelEvents.js';
import { AppError } from '../middleware/errorHandler.js';
import Hub from '../models/Hub.js';
import Parcel from '../models/Parcel.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { calculateCharge } from '../utils/charge.js';
import { serializeParcel } from '../utils/serialize.js';
import { createTrackingId } from '../utils/trackingId.js';

const STATUSES = new Set([
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
]);

const NEXT_STATUS = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

const ORIGIN_POPULATE = { path: 'originHubId', select: 'name city' };

async function findParcelByParam(id) {
  if (mongoose.isValidObjectId(id)) {
    const byId = await Parcel.findById(id);
    if (byId) return byId;
  }
  return Parcel.findOne({ trackingId: id });
}

async function uniqueTrackingId() {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const trackingId = createTrackingId();
    const exists = await Parcel.exists({ trackingId });
    if (!exists) return trackingId;
  }
  throw new AppError('Unable to generate a unique tracking ID', 500);
}

export const createParcel = asyncHandler(async (req, res) => {
  const hub = await Hub.findById(req.body.originHubId);
  if (!hub) {
    throw new AppError('Origin hub not found', 400);
  }
  if (!hub.isOperational) {
    throw new AppError('Origin hub is not operational', 400);
  }

  const charge = calculateCharge(req.body.weightKg, req.body.serviceType);
  const parcel = await Parcel.create({
    trackingId: await uniqueTrackingId(),
    customerId: req.user.id,
    originHubId: hub._id,
    destinationCity: req.body.destinationCity,
    weightKg: req.body.weightKg,
    serviceType: req.body.serviceType,
    charge,
    status: 'booked',
  });

  await parcel.populate(ORIGIN_POPULATE);
  parcelEvents.emit(PARCEL_BOOKED, {
    trackingId: parcel.trackingId,
    destinationCity: parcel.destinationCity,
    customerEmail: req.user.email,
  });
  res.status(201).json({ success: true, data: serializeParcel(parcel) });
});

export const getMyParcels = asyncHandler(async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .sort({ createdAt: -1 })
    .populate(ORIGIN_POPULATE);

  res.status(200).json({ success: true, data: parcels.map(serializeParcel) });
});

export const cancelParcel = asyncHandler(async (req, res) => {
  const parcel = await findParcelByParam(req.params.id);
  if (!parcel) {
    throw new AppError('Parcel not found', 404);
  }
  if (parcel.customerId.toString() !== req.user.id) {
    throw new AppError('You do not have permission to perform this action', 403);
  }
  if (parcel.status !== 'booked') {
    throw new AppError('Only booked parcels can be cancelled', 400);
  }

  parcel.status = 'cancelled';
  await parcel.save();
  await parcel.populate(ORIGIN_POPULATE);
  res.status(200).json({ success: true, data: serializeParcel(parcel) });
});

export const updateParcelStatus = asyncHandler(async (req, res) => {
  const { status } = req.body || {};
  if (!STATUSES.has(status)) {
    throw new AppError('Invalid parcel status', 400);
  }

  const parcel = await findParcelByParam(req.params.id);
  if (!parcel) {
    throw new AppError('Parcel not found', 404);
  }

  if (NEXT_STATUS[parcel.status] !== status) {
    throw new AppError(
      `Invalid status transition from ${parcel.status} to ${status}`,
      400
    );
  }

  parcel.status = status;
  await parcel.save();
  await parcel.populate(ORIGIN_POPULATE);
  res.status(200).json({ success: true, data: serializeParcel(parcel) });
});

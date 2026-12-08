import { AppError } from '../middleware/errorHandler.js';
import { HUBS_CACHE_KEY, hubCache } from '../config/cache.js';
import Hub from '../models/Hub.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { serializeHub } from '../utils/serialize.js';

export const listHubs = asyncHandler(async (req, res) => {
  const cachedHubs = hubCache.get(HUBS_CACHE_KEY);
  if (cachedHubs !== undefined) {
    res.set('X-Cache', 'HIT');
    return res.status(200).json({ success: true, data: cachedHubs });
  }

  const hubs = await Hub.find().sort({ city: 1, name: 1 });
  const data = hubs.map(serializeHub);
  hubCache.set(HUBS_CACHE_KEY, data);
  res.set('X-Cache', 'MISS');
  res.status(200).json({ success: true, data });
});

export const updateHub = asyncHandler(async (req, res) => {
  const hub = await Hub.findById(req.params.id);
  if (!hub) {
    throw new AppError('Hub not found', 404);
  }

  if (req.body.name !== undefined) hub.name = req.body.name;
  if (req.body.city !== undefined) hub.city = req.body.city;
  if (req.body.pincode !== undefined) hub.pincode = req.body.pincode;
  if (req.body.isOperational !== undefined) {
    hub.isOperational = Boolean(req.body.isOperational);
  }

  await hub.save();
  hubCache.del(HUBS_CACHE_KEY);
  res.status(200).json({ success: true, data: serializeHub(hub) });
});

import { AppError } from '../middleware/errorHandler.js';
import { store } from '../models/store.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listHubs = asyncHandler(async (req, res) => {
  const hubs = store.listHubs();
  res.status(200).json({ success: true, data: hubs });
});

export const updateHub = asyncHandler(async (req, res) => {
  const hub = store.findHubById(req.params.id);
  if (!hub) {
    throw new AppError('Hub not found', 404);
  }

  const updates = {};
  if (req.body.name !== undefined) updates.name = req.body.name;
  if (req.body.city !== undefined) updates.city = req.body.city;
  if (req.body.pincode !== undefined) updates.pincode = req.body.pincode;
  if (req.body.isOperational !== undefined) {
    updates.isOperational = Boolean(req.body.isOperational);
  }

  const saved = store.updateHub(req.params.id, updates);
  res.status(200).json({ success: true, data: saved });
});

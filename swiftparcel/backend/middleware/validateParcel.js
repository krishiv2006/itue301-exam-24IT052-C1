import { AppError } from './errorHandler.js';

const SERVICE_TYPES = new Set(['standard', 'express']);

export function validateParcel(req, res, next) {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body || {};
  const weight = Number(weightKg);

  if (!originHubId) {
    return next(new AppError('originHubId is required', 400));
  }
  if (!destinationCity || !String(destinationCity).trim()) {
    return next(new AppError('destinationCity is required', 400));
  }
  if (Number.isNaN(weight) || weight < 0.1 || weight > 30) {
    return next(new AppError('weightKg must be between 0.1 and 30', 400));
  }
  if (!SERVICE_TYPES.has(serviceType)) {
    return next(new AppError('serviceType must be standard or express', 400));
  }

  req.body.destinationCity = String(destinationCity).trim();
  req.body.weightKg = weight;
  next();
}

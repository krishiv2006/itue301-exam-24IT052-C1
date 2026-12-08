import { verifyToken } from '../config/jwt.js';
import { store } from '../models/store.js';
import { AppError } from './errorHandler.js';

export function authGuard(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new AppError('Authentication required', 401));
  }

  try {
    const payload = verifyToken(token);
    const user = store.findUserById(payload.id);
    if (!user) {
      return next(new AppError('Authentication required', 401));
    }
    req.user = { id: payload.id, role: payload.role };
    return next();
  } catch {
    return next(new AppError('Invalid or expired token', 401));
  }
}

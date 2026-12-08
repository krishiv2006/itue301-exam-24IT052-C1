import { verifyToken } from '../config/jwt.js';
import Customer from '../models/Customer.js';
import { AppError } from './errorHandler.js';

export async function authGuard(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new AppError('Authentication required', 401));
  }

  try {
    const payload = verifyToken(token);
    const user = await Customer.findById(payload.id);
    if (!user) {
      return next(new AppError('Authentication required', 401));
    }
    req.user = { id: user.id, role: user.role, email: user.email };
    return next();
  } catch (err) {
    if (err.statusCode) return next(err);
    return next(new AppError('Invalid or expired token', 401));
  }
}

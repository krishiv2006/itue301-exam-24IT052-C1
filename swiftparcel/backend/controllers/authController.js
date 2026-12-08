import bcrypt from 'bcrypt';
import { signToken } from '../config/jwt.js';
import { AppError } from '../middleware/errorHandler.js';
import { store } from '../models/store.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { toPublicUser } from '../utils/publicUser.js';

const SALT_ROUNDS = 10;

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body || {};

  if (!name || !email || !password) {
    throw new AppError('name, email and password are required', 400);
  }

  if (store.findUserByEmail(email)) {
    throw new AppError('Email already registered', 409);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = store.createUser({
    name,
    email,
    passwordHash,
    phone,
    role: 'customer',
  });

  const token = signToken(user);
  const customer = toPublicUser(user);

  res.status(201).json({
    success: true,
    data: { token, customer, role: customer.role },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    throw new AppError('email and password are required', 400);
  }

  const user = store.findUserByEmail(email);
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = signToken(user);
  const customer = toPublicUser(user);

  res.status(200).json({
    success: true,
    data: { token, customer, role: customer.role },
  });
});

import bcrypt from 'bcrypt';
import { signToken } from '../config/jwt.js';
import { AppError } from '../middleware/errorHandler.js';
import Customer from '../models/Customer.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { serializeUser } from '../utils/serialize.js';

const SALT_ROUNDS = 10;

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body || {};

  if (!name || !email || !password) {
    throw new AppError('name, email and password are required', 400);
  }

  const existing = await Customer.findOne({ email: String(email).toLowerCase() });
  if (existing) {
    throw new AppError('Email already registered', 409);
  }

  const user = await Customer.create({
    name,
    email,
    password: await bcrypt.hash(password, SALT_ROUNDS),
    phone,
    role: 'customer',
  });

  const token = signToken(user);
  const customer = serializeUser(user);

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

  const user = await Customer.findOne({ email: String(email).toLowerCase() }).select('+password');
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = signToken(user);
  const customer = serializeUser(user);

  res.status(200).json({
    success: true,
    data: { token, customer, role: customer.role },
  });
});

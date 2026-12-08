export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.status = String(statusCode).startsWith('4') ? 'fail' : 'error';
  }
}

export function notFound(req, res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

function mapMongooseError(err) {
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors || {})
      .map((item) => item.message)
      .join(', ') || err.message;
    return new AppError(message, 400);
  }

  if (err.name === 'CastError') {
    return new AppError(`Invalid ${err.path || 'id'}: ${err.value}`, 400);
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || 'field';
    return new AppError(`${field} already exists`, 409);
  }

  return null;
}

export function errorHandler(err, req, res, next) {
  void next;
  const mapped = mapMongooseError(err) || err;
  const statusCode = mapped.statusCode || 500;
  const message = mapped.message || 'Internal server error';
  res.status(statusCode).json({
    success: false,
    status: mapped.status || (statusCode >= 500 ? 'error' : 'fail'),
    message,
  });
}

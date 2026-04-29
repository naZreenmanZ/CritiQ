class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
    Error.captureStackTrace?.(this, this.constructor);
  }
}

const success = (res, { statusCode = 200, message = 'Success', data = null, meta = null } = {}) => {
  const payload = {
    success: true,
    message,
  };

  if (data !== null && typeof data !== 'undefined') payload.data = data;
  if (meta !== null && typeof meta !== 'undefined') payload.meta = meta;

  return res.status(statusCode).json(payload);
};

const fail = (res, { statusCode = 500, message = 'Internal Server Error', details = null, traceId = null, stack = null } = {}) => {
  const payload = {
    success: false,
    message,
    error: {
      code: statusCode,
      details,
    },
  };

  if (traceId) payload.traceId = traceId;
  if (stack) payload.error.stack = stack;

  return res.status(statusCode).json(payload);
};

module.exports = {
  AppError,
  success,
  fail,
};

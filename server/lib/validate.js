const { AppError } = require('./http');

const isPlainObject = (value) => value && typeof value === 'object' && !Array.isArray(value);

const sanitizeString = (value) => {
  if (typeof value !== 'string') return value;
  return value.trim();
};

const sanitizePayload = (payload) => {
  if (!isPlainObject(payload)) return payload;

  return Object.entries(payload).reduce((acc, [key, value]) => {
    if (typeof value === 'string') acc[key] = sanitizeString(value);
    else if (Array.isArray(value)) acc[key] = value.map((item) => (isPlainObject(item) ? sanitizePayload(item) : sanitizeString(item)));
    else if (isPlainObject(value)) acc[key] = sanitizePayload(value);
    else acc[key] = value;
    return acc;
  }, {});
};

const hasValue = (value) => {
  if (typeof value === 'string') return value.trim().length > 0;
  return value !== undefined && value !== null;
};

const validateRequired = (payload, fields) => {
  const missing = fields.filter((field) => !hasValue(payload[field]));
  if (missing.length) {
    throw new AppError(`Missing required field${missing.length > 1 ? 's' : ''}: ${missing.join(', ')}`, 400, { missing });
  }
};

const validateEmail = (email, field = 'email') => {
  if (!hasValue(email)) return;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(String(email).trim())) {
    throw new AppError(`Invalid ${field}`, 400, { field });
  }
};

const validateQuestions = (questions) => {
  if (!Array.isArray(questions) || questions.length === 0) {
    throw new AppError('questions must be a non-empty array', 400, { field: 'questions' });
  }

  questions.forEach((question, index) => {
    if (!question || typeof question !== 'object') {
      throw new AppError(`Question at index ${index} must be an object`, 400, { field: `questions[${index}]` });
    }
    validateRequired(question, ['type', 'q']);
  });
};

module.exports = {
  sanitizePayload,
  validateRequired,
  validateEmail,
  validateQuestions,
};

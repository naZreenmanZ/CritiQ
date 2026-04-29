const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const xss = require('xss-clean');
const mongoSanitize = require('express-mongo-sanitize');
const compression = require('express-compression');
const requestIp = require('request-ip');
const mongoose = require('mongoose');

const config = require('./config/config');
const usersRoute = require('./routes/users');
const questionsRoute = require('./routes/questions');
const customerRoute = require('./routes/customer');
const phoneRoute = require('./routes/phone');
const requestContext = require('./middlewares/requestContext');
const { expressLogger, expressErrorLogger } = require('./middlewares/logger');
const { generalLimiter } = require('./middlewares/rateLimiters');
const { AppError, success, fail } = require('./lib/http');
const ERROR_HANDLER = require('./lib/utils/utils');

const app = express();

app.use(generalLimiter);
app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: '50mb' }));
app.use(express.text({ type: 'text/plain', limit: '50mb' }));
app.use(requestIp.mw());
app.use(requestContext);
app.use(cors());
app.use(helmet());
app.use(helmet.crossOriginResourcePolicy({ policy: 'cross-origin' }));
app.use(helmet.referrerPolicy({ policy: 'no-referrer' }));
app.use(xss({ whiteList: { '*': ['style'], script: [] } }));
app.use(mongoSanitize());
app.use(compression());
app.use(expressLogger);

app.get(`${config.server.route}/pingServer`, (req, res) => {
  return success(res, {
    message: 'Server is healthy',
    data: {
      environment: config.server.nodeEnv,
      database: config.server.dbName,
    },
  });
});

app.use(`${config.server.route}/customers`, customerRoute);
app.use(`${config.server.route}/users`, usersRoute);
app.use(`${config.server.route}/questions`, questionsRoute);
app.use(`${config.server.route}/phone`, phoneRoute);

app.use((req, res, next) => {
  next(new AppError(ERROR_HANDLER.HTTP_ERRORS.ERROR_404, 404));
});

app.use(expressErrorLogger);

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = error.statusCode || 500;
  let message = error.message || ERROR_HANDLER.HTTP_ERRORS.ERROR_500;
  let details = error.details || null;

  if (error instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = 'Invalid ID';
    details = { path: error.path, value: error.value };
  } else if (error instanceof mongoose.Error.ValidationError) {
    statusCode = 422;
    message = 'Validation failed';
    details = Object.values(error.errors).map((err) => ({ field: err.path, message: err.message }));
  } else if (error?.code === 11000) {
    statusCode = 409;
    message = 'Resource already exists';
    details = { duplicateFields: Object.keys(error.keyPattern || {}) };
  }

  return fail(res, {
    statusCode,
    message,
    details,
    traceId: req.traceId,
    stack: config.server.nodeEnv === 'PROD' ? null : error.stack,
  });
});

module.exports = app;

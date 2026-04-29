const crypto = require('crypto');
const { logger } = require('./logger');

const requestContext = (req, res, next) => {
  const start = process.hrtime.bigint();
  const traceId = req.headers['x-correlation-id'] || req.headers['x-request-id'] || crypto.randomUUID();

  req.traceId = traceId;
  res.setHeader('X-Correlation-Id', traceId);

  res.on('finish', () => {
    const latencyMs = Number(process.hrtime.bigint() - start) / 1_000_000;
    const logPayload = {
      traceId,
      method: req.method,
      endpoint: req.originalUrl,
      status: res.statusCode,
      latencyMs: Number(latencyMs.toFixed(2)),
      ip: req.clientIp || req.ip,
    };

    const level = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info';
    if (logger?.log) logger.log({ level, message: logPayload });
    else console.log(logPayload);
  });

  next();
};

module.exports = requestContext;

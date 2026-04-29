const { printErrorLog, formatErrorString } = require('./helper');

exports.wrapAsync = (func) => async (req, res, next) => {
  try {
    await func(req, res, next);
  } catch (error) {
    printErrorLog(`${req.originalUrl} catch: ${formatErrorString(error)}`);
    next(error);
  }
};

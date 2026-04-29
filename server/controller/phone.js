const { wrapAsync } = require('../lib/wrapAsync');
const { AppError, success } = require('../lib/http');
const { sanitizePayload, validateRequired } = require('../lib/validate');
const PhoneService = require('../services/phone');

const create = async (req, res) => {
  const body = sanitizePayload(req.body);
  validateRequired(body, ['sid', 'id', 'phone']);

  const phone = await PhoneService.create({ sid: body.sid, id: body.id, phone: body.phone });

  return success(res, { statusCode: 201, message: 'Phone added successfully', data: phone });
};

const getOne = async (req, res) => {
  const query = sanitizePayload(req.query);
  validateRequired(query, ['phone']);

  const data = await PhoneService.getOne({ phone: query.phone });

  if (!data) {
    throw new AppError('Phone not found', 404);
  }

  return success(res, { message: 'Phone fetched successfully', data });
};

module.exports = {
  create: wrapAsync(create),
  getOne: wrapAsync(getOne),
};

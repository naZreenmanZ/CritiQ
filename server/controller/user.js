const { wrapAsync } = require('../lib/wrapAsync');
const { AppError, success } = require('../lib/http');
const { sanitizePayload, validateRequired, validateEmail } = require('../lib/validate');
const CONSTANTS = require('../lib/contants');
const UserService = require('../services/user');

const create = async (req, res) => {
  const body = sanitizePayload(req.body);
  validateRequired(body, ['companyName', 'companyEmail', 'companyLogoUrl', 'companyDescription', 'walletAddress']);
  validateEmail(body.companyEmail, 'companyEmail');

  const payload = {
    name: body.companyName,
    email: body.companyEmail.toLowerCase(),
    imageUrl: body.companyLogoUrl,
    description: body.companyDescription,
    walletAddress: body.walletAddress,
    role: CONSTANTS.USER_ROLE.COMPANY,
    type: CONSTANTS.USER_ROLE.COMPANY,
  };

  const user = await UserService.create(payload);

  return success(res, {
    statusCode: 201,
    message: 'Signup successful!',
    data: { id: user._id, name: user.name, email: user.email, walletAddress: user.walletAddress, type: user.type },
  });
};

const login = async (req, res) => {
  const body = sanitizePayload(req.body);
  validateRequired(body, ['walletAddress']);

  const user = await UserService.getOne({ walletAddress: body.walletAddress });

  if (!user) {
    throw new AppError('Wallet address not found. Please sign up first.', 401);
  }

  return success(res, { message: 'Login successful!', data: { user } });
};

module.exports = {
  create: wrapAsync(create),
  login: wrapAsync(login),
};

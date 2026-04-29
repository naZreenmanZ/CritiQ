// Backward-compatible export. New routes use controller/user.js for company auth.
const UserController = require('./user');

module.exports = {
  createComapny: UserController.create,
  loginCompany: UserController.login,
};

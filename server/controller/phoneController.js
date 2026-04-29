// Backward-compatible export. New routes use controller/phone.js.
const PhoneController = require('./phone');

module.exports = {
  createPhone: PhoneController.create,
  getPhone: PhoneController.getOne,
};

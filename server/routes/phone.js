const router = require('express').Router();
const PhoneController = require('../controller/phone');

router.post('/', PhoneController.create);
router.get('/', PhoneController.getOne);

module.exports = router;

const router = require('express').Router();
const CustomerController = require('../controller/customer');
const { sensitiveLimiter } = require('../middlewares/rateLimiters');

router.post('/create', CustomerController.createCustomer);
router.post('/login', sensitiveLimiter, CustomerController.loginCustomer);
router.post('/sendotp', sensitiveLimiter, CustomerController.sendOtp);
router.post('/sendmoney', sensitiveLimiter, CustomerController.sendMoney);

router.get('/getbalance', CustomerController.getBalance);
router.get('/getall', CustomerController.getAll);

module.exports = router;

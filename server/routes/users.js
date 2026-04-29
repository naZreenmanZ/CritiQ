const router = require('express').Router();
const UserController = require('../controller/user');
const { sensitiveLimiter } = require('../middlewares/rateLimiters');

router.post('/signup', UserController.create);
router.post('/login', sensitiveLimiter, UserController.login);

module.exports = router;

const router = require('express').Router();
const ctrl = require('../controllers/user.controller');
const validate = require('../middleware/validate');
const { authLimiter } = require('../middleware/rateLimit');
const { signupRules, loginRules } = require('../validators');

router.post('/signup', authLimiter, signupRules, validate, ctrl.signup);
router.post('/login', authLimiter, loginRules, validate, ctrl.login);

module.exports = router;

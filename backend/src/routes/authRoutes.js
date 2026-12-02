const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const { nameRule, emailRule, addressRule, passwordRule } = require('../validators/rules');
const auth = require('../controllers/authController');

router.post('/signup', [nameRule(), emailRule(), addressRule(), passwordRule()], validate, auth.signup);

router.post(
  '/login',
  [
    body('email').trim().toLowerCase().isEmail().withMessage('Enter a valid email address'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  auth.login
);

router.put(
  '/password',
  authenticate,
  [body('currentPassword').notEmpty().withMessage('Current password is required'), passwordRule('newPassword')],
  validate,
  auth.changePassword
);

module.exports = router;

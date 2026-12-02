const router = require('express').Router();
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const { nameRule, emailRule, addressRule, passwordRule } = require('../validators/rules');
const admin = require('../controllers/adminController');

router.use(authenticate, authorize('admin'));

router.get('/stats', admin.getStats);

router.get('/users', admin.listUsers);
router.get('/users/:id', param('id').isInt({ min: 1 }).withMessage('Invalid user id'), validate, admin.getUser);
router.post(
  '/users',
  [
    nameRule(),
    emailRule(),
    addressRule(),
    passwordRule(),
    body('role').isIn(['admin', 'user', 'owner']).withMessage('Role must be admin, user or owner'),
  ],
  validate,
  admin.createUser
);

router.get('/stores', admin.listStores);
router.post(
  '/stores',
  [
    nameRule('Store name'),
    emailRule(),
    addressRule(),
    body('ownerId').optional({ values: 'falsy' }).isInt({ min: 1 }).withMessage('Invalid owner'),
  ],
  validate,
  admin.createStore
);

module.exports = router;

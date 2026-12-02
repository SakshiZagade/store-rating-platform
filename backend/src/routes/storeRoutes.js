const router = require('express').Router();
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const stores = require('../controllers/storeController');

router.use(authenticate, authorize('user'));

router.get('/', stores.listStores);

router.put(
  '/:id/rating',
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid store id'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be a whole number between 1 and 5'),
  ],
  validate,
  stores.submitRating
);

module.exports = router;

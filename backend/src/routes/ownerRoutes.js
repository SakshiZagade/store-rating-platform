const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const owner = require('../controllers/ownerController');

router.get('/dashboard', authenticate, authorize('owner'), owner.getDashboard);

module.exports = router;

const router = require('express').Router();
const attemptController = require('../controllers/attemptController');
const { protect, authorize } = require('../middleware/auth');

router.get('/my', protect, authorize('student'), attemptController.getMyAttempts);
router.get('/summary', protect, authorize('student'), attemptController.getMySummary);

module.exports = router;
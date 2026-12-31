const router = require('express').Router();
const { rateLimit } = require('express-rate-limit');
const attemptController = require('../controllers/attemptController');
const aiController = require('../controllers/aiController');
const { protect, authorize } = require('../middleware/auth');

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many AI requests, please try again later' },
});

router.get('/my', protect, authorize('student'), attemptController.getMyAttempts);
router.get('/summary', protect, authorize('student'), attemptController.getMySummary);
router.get('/ai-advice', protect, authorize('student'), aiLimiter, aiController.getAIStudyAdvice);

module.exports = router;
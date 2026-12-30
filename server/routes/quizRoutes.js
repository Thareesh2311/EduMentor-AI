const router = require('express').Router();
const quizController = require('../controllers/quizController');
const attemptController = require('../controllers/attemptController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('teacher'), quizController.createQuiz);
router.get('/', protect, quizController.getQuizzes);
router.get('/:id', protect, quizController.getQuizById);
router.delete('/:id', protect, authorize('teacher'), quizController.deleteQuiz);

router.post('/:id/attempts', protect, authorize('student'), attemptController.submitAttempt);
router.get('/:id/attempts', protect, authorize('teacher'), attemptController.getQuizAttempts);

module.exports = router;
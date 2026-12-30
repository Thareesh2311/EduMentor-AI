const router = require('express').Router();
const authController = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', protect, authController.getMe);

// Temporary RBAC test route (teacher only) — keep or remove before submission
router.get('/teacher-ping', protect, authorize('teacher'), (req, res) => {
  res.json({ message: 'Teacher access granted', user: req.user });
});

module.exports = router;
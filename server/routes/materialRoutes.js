const router = require('express').Router();
const { rateLimit } = require('express-rate-limit');
const upload = require('../config/multer');
const materialController = require('../controllers/materialController');
const aiController = require('../controllers/aiController');
const { protect, authorize } = require('../middleware/auth');

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many AI requests, please try again later' },
});

router.post(
  '/',
  protect,
  authorize('teacher'),
  upload.single('file'),
  materialController.uploadMaterial
);

router.get('/', protect, materialController.getMaterials);
router.get('/:id', protect, materialController.getMaterialById);
router.get('/:id/download', protect, materialController.downloadMaterial);

router.post('/:id/ask', protect, aiLimiter, aiController.askMaterialQuestion);
router.post(
  '/:id/generate-quiz',
  protect,
  authorize('teacher'),
  aiLimiter,
  aiController.generateQuizFromMaterial
);

router.delete(
  '/:id',
  protect,
  authorize('teacher'),
  materialController.deleteMaterial
);

module.exports = router;
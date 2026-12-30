const router = require('express').Router();
const upload = require('../config/multer');
const materialController = require('../controllers/materialController');
const { protect, authorize } = require('../middleware/auth');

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

router.delete(
  '/:id',
  protect,
  authorize('teacher'),
  materialController.deleteMaterial
);

module.exports = router;
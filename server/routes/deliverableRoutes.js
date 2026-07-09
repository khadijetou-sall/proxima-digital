const express = require('express');
const {
  getProjectDeliverables,
  getClientDeliverables,
  getAll,
  getById,
  create,
  validate,
  remove,
} = require('../controllers/deliverableController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/client', authMiddleware, getClientDeliverables);
router.get('/all', adminMiddleware, getAll);
router.get('/project/:projectId', authMiddleware, getProjectDeliverables);
router.get('/:id', authMiddleware, getById);
router.post('/', adminMiddleware, upload.single('file'), create);
router.put('/:id/validate', authMiddleware, validate);
router.delete('/:id', adminMiddleware, remove);

module.exports = router;

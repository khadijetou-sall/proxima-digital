const express = require('express');
const {
  getAll,
  getById,
  apply,
  updateStatus,
  update,
  remove,
  getStats,
} = require('../controllers/partnerController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/all', adminMiddleware, getAll);
router.get('/stats', adminMiddleware, getStats);
router.get('/:id', adminMiddleware, getById);
router.post('/apply', upload.array('documents'), apply);
router.put('/:id/status', adminMiddleware, updateStatus);
router.put('/:id', adminMiddleware, update);
router.delete('/:id', adminMiddleware, remove);

module.exports = router;

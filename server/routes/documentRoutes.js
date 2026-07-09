const express = require('express');
const {
  getAll,
  getClientDocuments,
  getById,
  create,
  remove,
} = require('../controllers/documentController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

router.get('/client', authMiddleware, getClientDocuments);
router.get('/all', adminMiddleware, getAll);
router.get('/:id', authMiddleware, getById);
router.post('/', adminMiddleware, create);
router.delete('/:id', adminMiddleware, remove);

module.exports = router;

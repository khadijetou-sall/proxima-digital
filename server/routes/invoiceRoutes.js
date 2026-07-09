const express = require('express');
const {
  getClientInvoices,
  getAll,
  getById,
  create,
  updateStatus,
  remove,
  downloadPdf,
} = require('../controllers/invoiceController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

router.get('/client', authMiddleware, getClientInvoices);
router.get('/all', adminMiddleware, getAll);
router.get('/:id', authMiddleware, getById);
router.post('/', adminMiddleware, create);
router.put('/:id/status', adminMiddleware, updateStatus);
router.delete('/:id', adminMiddleware, remove);
router.get('/:id/pdf', authMiddleware, downloadPdf);

module.exports = router;

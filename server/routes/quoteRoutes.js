const express = require('express');
const {
  getClientQuotes,
  getAll,
  getById,
  create,
  update,
  remove,
  downloadPdf,
  clientRespond,
  convertToInvoice,
} = require('../controllers/quoteController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

router.get('/client', authMiddleware, getClientQuotes);
router.get('/all', adminMiddleware, getAll);
router.get('/:id', authMiddleware, getById);
router.post('/', adminMiddleware, create);
router.put('/:id', adminMiddleware, update);
router.post('/:id/respond', authMiddleware, clientRespond);
router.post('/:id/convert-to-invoice', adminMiddleware, convertToInvoice);
router.delete('/:id', adminMiddleware, remove);
router.get('/:id/pdf', authMiddleware, downloadPdf);

module.exports = router;

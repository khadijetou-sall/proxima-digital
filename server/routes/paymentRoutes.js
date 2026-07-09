const express = require('express');
const {
  getClientPayments,
  getAll,
  createPayment,
  createStripeSession,
  getPaymentHistory,
  stripeWebhook,
} = require('../controllers/paymentController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

router.get('/client', authMiddleware, getClientPayments);
router.get('/all', adminMiddleware, getAll);
router.get('/history', adminMiddleware, getPaymentHistory);
router.post('/', adminMiddleware, createPayment);
router.post('/create-stripe-session', authMiddleware, createStripeSession);

module.exports = router;

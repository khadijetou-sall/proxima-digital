const express = require('express');
const {
  getProfile,
  updateProfile,
  updatePassword,
} = require('../controllers/profileController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', authMiddleware, getProfile);
router.put('/', authMiddleware, updateProfile);
router.put('/password', authMiddleware, updatePassword);

module.exports = router;

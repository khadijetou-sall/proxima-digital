const express = require('express');
const {
  getAll,
  getClientContracts,
  getById,
  create,
  update,
  sign,
  remove,
} = require('../controllers/contractController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

router.get('/client', authMiddleware, getClientContracts);
router.get('/all', adminMiddleware, getAll);
router.get('/:id', authMiddleware, getById);
router.post('/', adminMiddleware, create);
router.put('/:id', adminMiddleware, update);
router.post('/:id/sign', authMiddleware, sign);
router.delete('/:id', adminMiddleware, remove);

module.exports = router;

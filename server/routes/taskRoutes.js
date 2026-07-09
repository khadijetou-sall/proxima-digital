const express = require('express');
const {
  getAll,
  getById,
  create,
  update,
  remove,
} = require('../controllers/taskController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

router.get('/', adminMiddleware, getAll);
router.get('/:id', adminMiddleware, getById);
router.post('/', adminMiddleware, create);
router.put('/:id', adminMiddleware, update);
router.delete('/:id', adminMiddleware, remove);

module.exports = router;

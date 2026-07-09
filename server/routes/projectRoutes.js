const express = require('express');
const {
  getClientProjects,
  getById,
  create,
  update,
  delete: deleteProject,
  getAll,
  updateProgress,
  updateStatus,
  addComment,
  getByType,
} = require('../controllers/projectController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

router.get('/client', authMiddleware, getClientProjects);
router.get('/all', adminMiddleware, getAll);
router.get('/type/:projectType', adminMiddleware, getByType);
router.get('/:id', authMiddleware, getById);
router.post('/', authMiddleware, create);
router.put('/:id', authMiddleware, update);
router.put('/:id/progress', adminMiddleware, updateProgress);
router.put('/:id/status', adminMiddleware, updateStatus);
router.post('/:id/comments', authMiddleware, addComment);
router.delete('/:id', adminMiddleware, deleteProject);

module.exports = router;

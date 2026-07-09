const express = require('express');
const {
  getClients,
  getClientById,
  toggleUserStatus,
  removeClient,
  getStats,
  getRevenueData,
  getCollaborators,
  createCollaborator,
  removeCollaborator,
} = require('../controllers/adminController');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

router.get('/clients', adminMiddleware, getClients);
router.get('/clients/:id', adminMiddleware, getClientById);
router.put('/clients/:id/toggle-status', adminMiddleware, toggleUserStatus);
router.delete('/clients/:id', adminMiddleware, removeClient);
router.get('/stats', adminMiddleware, getStats);
router.get('/revenue', adminMiddleware, getRevenueData);
router.get('/collaborators', adminMiddleware, getCollaborators);
router.post('/collaborators', adminMiddleware, createCollaborator);
router.delete('/collaborators/:id', adminMiddleware, removeCollaborator);

module.exports = router;

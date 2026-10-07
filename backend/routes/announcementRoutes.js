import { Router } from 'express';
import {
  getAll,
  getById,
  create,
  update,
  remove
} from '../controllers/announcementController.js';
import { authenticateUser } from '../middleware/authMiddleware.js';
import { requireAdmin, requireRoles } from '../middleware/roleMiddleware.js';

const router = Router();

// GET /api/announcements - Residents and Admins can view announcements
router.get('/', authenticateUser, requireRoles('resident', 'admin'), getAll);

// GET /api/announcements/:id - Residents and Admins can view announcement details
router.get('/:id', authenticateUser, requireRoles('resident', 'admin'), getById);

// POST /api/announcements - Admin only
router.post('/', authenticateUser, requireAdmin, create);

// PUT /api/announcements/:id - Admin only
router.put('/:id', authenticateUser, requireAdmin, update);

// DELETE /api/announcements/:id - Admin only
router.delete('/:id', authenticateUser, requireAdmin, remove);

export default router;

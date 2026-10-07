import { Router } from 'express';
import {
  getAll,
  getById,
  create,
  update,
  remove
} from '../controllers/projectController.js';
import { authenticateUser } from '../middleware/authMiddleware.js';
import { requireAdmin, requireRoles } from '../middleware/roleMiddleware.js';

const router = Router();

// GET /api/projects - Residents and Admins can view projects
router.get('/', authenticateUser, requireRoles('resident', 'admin'), getAll);

// GET /api/projects/:id - Residents and Admins can view project details
router.get('/:id', authenticateUser, requireRoles('resident', 'admin'), getById);

// POST /api/projects - Admins can create projects
router.post('/', authenticateUser, requireAdmin, create);

// PUT /api/projects/:id - Admins can update projects
router.put('/:id', authenticateUser, requireAdmin, update);

// DELETE /api/projects/:id - Admins can delete projects
router.delete('/:id', authenticateUser, requireAdmin, remove);

export default router;

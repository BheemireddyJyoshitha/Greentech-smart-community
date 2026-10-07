import { Router } from 'express';
import {
  getAll,
  getById,
  create,
  update,
  remove
} from '../controllers/initiativeController.js';
import { authenticateUser } from '../middleware/authMiddleware.js';
import { requireResident, requireAdmin, requireRoles } from '../middleware/roleMiddleware.js';

const router = Router();

// GET /api/initiatives - Residents and Admins can view initiatives
router.get('/', authenticateUser, requireRoles('resident', 'admin'), getAll);

// GET /api/initiatives/:id - Residents and Admins can view initiative details
router.get('/:id', authenticateUser, requireRoles('resident', 'admin'), getById);

// POST /api/initiatives - Residents can suggest initiatives
router.post('/', authenticateUser, requireResident, create);

// PUT /api/initiatives/:id - Admins can approve/reject/update initiatives
router.put('/:id', authenticateUser, requireAdmin, update);

// DELETE /api/initiatives/:id - Admins can delete initiatives
router.delete('/:id', authenticateUser, requireAdmin, remove);

export default router;

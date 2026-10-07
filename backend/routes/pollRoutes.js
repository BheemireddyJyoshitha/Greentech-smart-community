import { Router } from 'express';
import {
  getAll,
  getById,
  create,
  update,
  remove,
  vote
} from '../controllers/pollController.js';
import { authenticateUser } from '../middleware/authMiddleware.js';
import { requireResident, requireAdmin, requireRoles } from '../middleware/roleMiddleware.js';

const router = Router();

// GET /api/polls - Residents and Admins can view polls
router.get('/', authenticateUser, requireRoles('resident', 'admin'), getAll);

// GET /api/polls/:id - Residents and Admins can view a single poll
router.get('/:id', authenticateUser, requireRoles('resident', 'admin'), getById);

// POST /api/polls - Admins can create polls
router.post('/', authenticateUser, requireAdmin, create);

// PUT /api/polls/:id - Admins can update polls
router.put('/:id', authenticateUser, requireAdmin, update);

// DELETE /api/polls/:id - Admins can delete polls
router.delete('/:id', authenticateUser, requireAdmin, remove);

// POST /api/polls/:id/vote - Residents can vote in polls
router.post('/:id/vote', authenticateUser, requireResident, vote);

export default router;

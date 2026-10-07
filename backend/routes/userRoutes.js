import { Router } from 'express';
import { getProfile } from '../controllers/authController.js';
import { authenticateUser } from '../middleware/authMiddleware.js';
import { requireRoles } from '../middleware/roleMiddleware.js';

const router = Router();

// GET /api/users/:id - Accessible to authenticated resident (own profile) or admin
router.get('/:id', authenticateUser, requireRoles('resident', 'admin'), getProfile);

export default router;

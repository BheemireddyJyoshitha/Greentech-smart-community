import { Router } from 'express';
import {
  getImpact,
  getByMonth,
  create,
  update
} from '../controllers/impactController.js';
import { authenticateUser } from '../middleware/authMiddleware.js';
import { requireAdmin, requireRoles } from '../middleware/roleMiddleware.js';

const router = Router();

// GET /api/impact - Residents and Admins can view impact reports
router.get('/', authenticateUser, requireRoles('resident', 'admin'), getImpact);

// GET /api/impact/:month - Residents and Admins can view monthly impact
router.get('/:month', authenticateUser, requireRoles('resident', 'admin'), getByMonth);

// POST /api/impact - Admins can create monthly impact records
router.post('/', authenticateUser, requireAdmin, create);

// PUT /api/impact/:month - Admins can update monthly impact
router.put('/:month', authenticateUser, requireAdmin, update);

export default router;

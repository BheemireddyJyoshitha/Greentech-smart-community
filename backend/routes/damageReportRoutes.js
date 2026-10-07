import { Router } from 'express';
import {
  getAll,
  getById,
  create,
  updateStatus
} from '../controllers/damageReportController.js';
import { authenticateUser } from '../middleware/authMiddleware.js';
import { requireResident, requireAdmin, requireRoles } from '../middleware/roleMiddleware.js';

const router = Router();

// GET /api/damage-reports - Residents view their reports; Admins view all reports
router.get('/', authenticateUser, requireRoles('resident', 'admin'), getAll);

// GET /api/damage-reports/:id - Residents view their report; Admins view any report
router.get('/:id', authenticateUser, requireRoles('resident', 'admin'), getById);

// POST /api/damage-reports - Residents can create damage reports
router.post('/', authenticateUser, requireResident, create);

// PUT /api/damage-reports/:id/status - Admins can update damage report status
router.put('/:id/status', authenticateUser, requireAdmin, updateStatus);

export default router;

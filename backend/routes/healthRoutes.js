import { Router } from 'express';
import { checkHealth } from '../controllers/healthController.js';

const router = Router();

/**
 * Health Routes
 * Handles system health verification
 */

// GET /api/health
router.get('/health', checkHealth);

export default router;

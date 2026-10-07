import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import announcementRoutes from './announcementRoutes.js';
import initiativeRoutes from './initiativeRoutes.js';
import pollRoutes from './pollRoutes.js';
import damageReportRoutes from './damageReportRoutes.js';
import projectRoutes from './projectRoutes.js';
import impactRoutes from './impactRoutes.js';

const apiRouter = Router();

/**
 * Main API Route Aggregator
 * Mounts all sub-routers under /api
 */

// 0. Health
apiRouter.use('/', healthRoutes);

// 1. Auth & Users
apiRouter.use('/auth', authRoutes);
apiRouter.use('/users', userRoutes);

// 2. Announcements
apiRouter.use('/announcements', announcementRoutes);

// 3. Initiatives
apiRouter.use('/initiatives', initiativeRoutes);

// 4. Polls
apiRouter.use('/polls', pollRoutes);

// 5. Damage Reports
apiRouter.use('/damage-reports', damageReportRoutes);

// 6. Before/After Projects
apiRouter.use('/projects', projectRoutes);

// 7. Monthly Impact
apiRouter.use('/impact', impactRoutes);

export default apiRouter;

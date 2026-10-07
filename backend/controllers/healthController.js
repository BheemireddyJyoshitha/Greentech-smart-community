import { getHealthStatus } from '../services/healthService.js';

/**
 * Health Controller
 * Handles incoming HTTP requests for API diagnostics and health-checks
 * 
 * @route GET /api/health
 * @desc Returns API health status
 * @access Public
 */
export const checkHealth = (req, res) => {
  const status = getHealthStatus();
  return res.status(200).json(status);
};

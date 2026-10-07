/**
 * =============================================================================
 * ROLE-BASED AUTHORIZATION MIDDLEWARE (RBAC)
 * =============================================================================
 * 
 * Enforces role-level access control for Smart Community endpoints.
 * Supports two primary roles:
 *   - 'resident'
 *   - 'admin'
 * 
 * Must be placed after `authenticateUser` in the middleware chain so `req.user`
 * is already populated.
 * =============================================================================
 */

/**
 * Require 'resident' role
 * Used for resident-specific actions (e.g., suggesting initiatives, voting in polls, submitting damage reports)
 */
export const requireResident = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required before checking user role.'
    });
  }

  if (req.user.role !== 'resident') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Resident role is required to perform this action.'
    });
  }

  next();
};

/**
 * Require 'admin' role
 * Used for administrative management actions (e.g., managing announcements, polls, approving initiatives, updating statuses, projects, and impact)
 */
export const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required before checking administrator privileges.'
    });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Administrator privileges are required for this resource.'
    });
  }

  next();
};

/**
 * Flexible role guard allowing any of the specified roles (e.g., ['resident', 'admin'])
 * Used on shared read endpoints accessible to both authenticated residents and administrators.
 */
export const requireRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${allowedRoles.join(' or ')}.`
      });
    }

    next();
  };
};

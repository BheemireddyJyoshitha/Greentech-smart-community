import { verifyAuthToken } from '../services/authService.js';

/**
 * =============================================================================
 * AUTHENTICATION MIDDLEWARE (Firebase-Ready)
 * =============================================================================
 * 
 * Extracts the Bearer token from the Authorization header, delegates verification
 * to the modular `verifyAuthToken` service, and attaches `req.user` (`{ id, name, email, role }`).
 * 
 * When Firebase Authentication is integrated later, this middleware does not
 * need to change because token verification is abstracted in `authService.js`.
 * =============================================================================
 */

export const authenticateUser = async (req, res, next) => {
  try {
    let token = null;

    const authHeader = req.headers.authorization || req.headers.Authorization;
    if (authHeader && typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7).trim();
    } else if (req.headers['x-auth-token']) {
      token = String(req.headers['x-auth-token']).trim();
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in and provide a valid Bearer token.'
      });
    }

    const authenticatedUser = await verifyAuthToken(token);
    req.user = authenticatedUser;
    next();
  } catch (error) {
    const statusCode = error.statusCode || 401;
    return res.status(statusCode).json({
      success: false,
      message: error.message || 'Authentication failed. Invalid or expired token.'
    });
  }
};

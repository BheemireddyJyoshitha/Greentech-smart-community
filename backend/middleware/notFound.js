/**
 * 404 Route Not Found Middleware
 * Intercepts any request that does not match an existing API route
 */
export const notFound = (req, res, next) => {
  const error = new Error(`Resource not found - ${req.originalUrl}`);
  res.status(404).json({
    success: false,
    message: error.message,
    statusCode: 404
  });
};

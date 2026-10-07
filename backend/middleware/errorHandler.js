/**
 * Centralized Global Error Handling Middleware
 * Catches unhandled errors, JSON syntax errors, and formats consistent JSON error responses
 */
export const errorHandler = (err, req, res, next) => {
  // Handle malformed JSON request body errors from express.json()
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Malformed JSON payload in request body',
      statusCode: 400
    });
  }

  const statusCode =
    err.statusCode ||
    err.status ||
    (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500);

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    statusCode: statusCode,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack
  });
};

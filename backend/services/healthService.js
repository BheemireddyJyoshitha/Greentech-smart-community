/**
 * Health Check Service
 * Contains business logic for system status and diagnostics
 */
export const getHealthStatus = () => {
  return {
    success: true,
    message: 'Smart Community API is running'
  };
};

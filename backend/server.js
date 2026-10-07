/**
 * =============================================================================
 * SMART COMMUNITY INITIATIVES - BACKEND REST API SERVER
 * =============================================================================
 * 
 * Architecture Overview:
 * -----------------------------------------------------------------------------
 * • routes/       : Defines API endpoints and URL path mappings. Dispatches
 *                   incoming requests to appropriate controller functions.
 * • controllers/  : Extracts request parameters, orchestrates service logic,
 *                   and formats HTTP responses with appropriate status codes.
 * • services/     : Encapsulates pure business logic and operations, keeping
 *                   controllers lean and decoupled from persistence mechanisms.
 * • middleware/   : Houses reusable Express request interceptors, including CORS,
 *                   request logging, 404 handlers, and centralized error handling.
 * • models/       : Declares domain entities, data schemas, and object shapes
 *                   for future database persistence (e.g. MongoDB or SQL).
 * • data/         : Contains initial JSON mock data and seed records for
 *                   development and testing before database integration.
 * =============================================================================
 */

import express from 'express';
import dotenv from 'dotenv';
import { corsConfig } from './middleware/corsConfig.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import apiRouter from './routes/index.js';

// Load environment variables from .env
dotenv.config();

const app = express();
const PORT = process.env.BACKEND_PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

/**
 * -----------------------------------------------------------------------------
 * 1. Global Pre-Routing Middleware
 * -----------------------------------------------------------------------------
 */

// Enable Cross-Origin Resource Sharing (CORS) for client communication
app.use(corsConfig());

// Parse incoming JSON payloads
app.use(express.json());

// Parse URL-encoded bodies
app.use(express.urlencoded({ extended: true }));

/**
 * -----------------------------------------------------------------------------
 * 2. API Routes
 * -----------------------------------------------------------------------------
 */

// Mount all REST API endpoints under /api
app.use('/api', apiRouter);

// Root informational endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Smart Community Initiatives API Server',
    version: '1.0.0',
    documentation: '/api/health'
  });
});

/**
 * -----------------------------------------------------------------------------
 * 3. Error Handling Middleware
 * -----------------------------------------------------------------------------
 */

// Handle requests for non-existent endpoints (404)
app.use(notFound);

// Centralized error handler for unhandled runtime exceptions (500)
app.use(errorHandler);

/**
 * -----------------------------------------------------------------------------
 * 4. Server Initialization
 * -----------------------------------------------------------------------------
 */
const server = app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(` Smart Community Initiatives - Backend REST API`);
  console.log(` Environment : ${NODE_ENV}`);
  console.log(` Server Port : ${PORT}`);
  console.log(` HealthCheck : http://localhost:${PORT}/api/health`);
  console.log(`=======================================================`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`Backend REST API is already running on port ${PORT}.`);
  } else {
    console.error('Backend server error:', err);
  }
});

export default app;

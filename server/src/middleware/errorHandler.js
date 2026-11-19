import { config } from '../config/env.js';

/**
 * Central error handling middleware.
 * Returns clean generic messages to the client while logging details privately.
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);

  // Private log (sanitized)
  console.error(`[Error] ${req.method} ${req.originalUrl} - ${err.message}`);
  if (config.env === 'development' && err.stack) {
    console.error(err.stack);
  }

  res.status(statusCode).json({
    success: false,
    message: err.userFacingMessage || (statusCode === 500 ? 'An unexpected server error occurred.' : err.message),
    ...(config.env === 'development' ? { error: err.message } : {}),
  });
}

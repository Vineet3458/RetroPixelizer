import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config/env.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';

import healthRoutes from './routes/healthRoutes.js';
import historyRoutes from './routes/historyRoutes.js';
import presetRoutes from './routes/presetRoutes.js';

const app = express();

// Security headers
app.use(helmet());

// CORS configuration restricted to client origin
app.use(
  cors({
    origin: config.clientUrl,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Request logging (sanitized, non-sensitive)
if (config.env !== 'test') {
  app.use(morgan(config.env === 'production' ? 'combined' : 'dev'));
}

// Body parsers with configured limit
app.use(express.json({ limit: `${config.maxFileSizeMb}mb` }));
app.use(express.urlencoded({ extended: true, limit: `${config.maxFileSizeMb}mb` }));

// Rate limiting for API endpoints
app.use('/api', apiLimiter);

// API Routes
app.use('/api/health', healthRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/presets', presetRoutes);

// 404 handler for unknown routes
app.use((req, res, next) => {
  const err = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  err.statusCode = 404;
  next(err);
});

// Central error handler
app.use(errorHandler);

export default app;

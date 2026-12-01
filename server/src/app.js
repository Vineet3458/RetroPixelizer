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

// Allowed origins resolution
const configuredOrigins = config.clientUrl
  ? config.clientUrl.split(',').map((url) => url.trim().replace(/\/$/, ''))
  : ['http://localhost:5173', 'https://retro-pixelizer.vercel.app/'];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow server-to-server or curl requests with no origin
      if (!origin) return callback(null, true);

      const normalizedOrigin = origin.replace(/\/$/, '');
      const isConfigured = configuredOrigins.includes(normalizedOrigin);
      const isDevLocalhost =
        config.env === 'development' &&
        /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(normalizedOrigin);

      if (isConfigured || isDevLocalhost) {
        callback(null, true);
      } else {
        const corsError = new Error(`Origin ${origin} not allowed by CORS`);
        corsError.statusCode = 403;
        callback(corsError);
      }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

// Request logging (sanitized, non-sensitive)
if (config.env !== 'test') {
  app.use(morgan(config.env === 'production' ? 'combined' : 'dev'));
}

// Body parsers with configured limit
app.use(express.json({ limit: `${config.maxFileSizeMb}mb` }));
app.use(express.urlencoded({ extended: true, limit: `${config.maxFileSizeMb}mb` }));

app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'RetroPixelizer API is running',
    endpoints: {
      health: '/api/health',
      history: '/api/history',
      presets: '/api/presets',
    },
  });
});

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

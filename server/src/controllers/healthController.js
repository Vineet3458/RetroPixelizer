import { isDbConnected } from '../config/database.js';
import { config } from '../config/env.js';

export function getHealth(req, res) {
  res.json({
    status: 'ok',
    appName: 'RetroPixelizer',
    environment: config.env,
    uptimeSeconds: Math.floor(process.uptime()),
    database: isDbConnected() ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
}

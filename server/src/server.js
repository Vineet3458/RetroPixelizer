import app from './app.js';
import { config } from './config/env.js';
import { connectDB } from './config/database.js';

function startListening(targetPort, maxRetries = 5) {
  return new Promise((resolve, reject) => {
    const server = app.listen(targetPort, () => {
      console.log(`[Server] RetroPixelizer API running on port ${targetPort} (${config.env})`);
      resolve(server);
    });

    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE' && maxRetries > 0) {
        const nextPort = targetPort + 1;
        console.warn(`[Server] Port ${targetPort} is currently in use. Attempting fallback port ${nextPort}...`);
        resolve(startListening(nextPort, maxRetries - 1));
      } else {
        reject(err);
      }
    });
  });
}

async function startServer() {
  // Attempt MongoDB connection
  await connectDB();

  try {
    const server = await startListening(config.port);

    const shutdown = () => {
      console.log('[Server] Shutting down gracefully...');
      server.close(() => {
        console.log('[Server] Closed.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  } catch (error) {
    console.error(`[Server] Failed to bind to port: ${error.message}`);
    process.exit(1);
  }
}

startServer();

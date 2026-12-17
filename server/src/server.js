import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env } from './config/env.js';

let server;

async function startServer() {
  await connectDatabase(env.mongoUri);
  console.log(`[OpsPulse API] Connected to MongoDB: ${env.mongoUri}`);

  const app = createApp();
  server = app.listen(env.port, () => {
    console.log(`[OpsPulse API] Listening on http://localhost:${env.port}`);
  });
}

async function shutdown(signal) {
  console.log(`[OpsPulse API] Received ${signal}, shutting down...`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDatabase();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer().catch((error) => {
  console.error('[OpsPulse API] Failed to start:', error.message);
  process.exit(1);
});

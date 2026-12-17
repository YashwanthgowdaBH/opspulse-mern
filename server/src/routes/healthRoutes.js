import { Router } from 'express';
import mongoose from 'mongoose';

const router = Router();

/**
 * Health check endpoint reporting API and MongoDB connection readiness.
 * GET /api/health
 */
router.get('/', (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    success: dbReady,
    service: 'opspulse-api',
    database: dbReady ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

export default router;

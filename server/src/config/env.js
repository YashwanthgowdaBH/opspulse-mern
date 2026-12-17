import dotenv from 'dotenv';

dotenv.config();

/**
 * Validated runtime configuration loaded from environment variables.
 */
export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/opspulse',
  jwtSecret: process.env.JWT_SECRET || 'opspulse-dev-secret-change-in-prod',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
};

if (env.nodeEnv === 'production' && env.jwtSecret === 'opspulse-dev-secret-change-in-prod') {
  throw new Error('JWT_SECRET must be explicitly configured in production');
}

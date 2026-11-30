const path = require('node:path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '..', '.env'), quiet: true });

function requireInteger(name, value, { allowZero = false } = {}) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < (allowZero ? 0 : 1)) {
    throw new Error(`Invalid or missing environment variable: ${name}`);
  }
  return parsed;
}

const requiredNames = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'CURRENT_USER_ID'];
const missing = requiredNames.filter(
  (name) => process.env[name] === undefined || process.env[name] === '',
);

if (process.env.DB_PASSWORD === undefined) {
  missing.push('DB_PASSWORD');
}

if (missing.length > 0) {
  throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
}

const nodeEnv = process.env.NODE_ENV || 'development';
const port = requireInteger('PORT', process.env.PORT || 5000);
const dbPort = requireInteger('DB_PORT', process.env.DB_PORT, { allowZero: false });

const config = {
  nodeEnv,
  isProduction: nodeEnv === 'production',
  port,
  db: {
    host: process.env.DB_HOST,
    port: dbPort,
    name: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  },
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  currentUserId: requireInteger('CURRENT_USER_ID', process.env.CURRENT_USER_ID),
  feed: {
    defaultLimit: 20,
    maxLimit: 50,
  },
  swipeRateLimit: {
    windowMs: 60 * 1000,
    limit: 30,
  },
};

module.exports = Object.freeze(config);

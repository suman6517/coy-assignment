const environment = require('./environment');
const AppError = require('../utils/AppError');

const allowedOrigins = new Set(
  environment.frontendUrl
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
);

const corsOptions = {
  origin(origin, callback) {
    // Requests without an Origin (health checks, curl) are not browser clients.
    if (!origin || allowedOrigins.has(origin)) {
      callback(null, true);
      return;
    }
    callback(new AppError('Origin not allowed by CORS', 403));
  },
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Accept', 'X-Demo-User-Id'],
  optionsSuccessStatus: 204,
};

module.exports = corsOptions;

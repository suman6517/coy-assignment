const environment = require('../config/environment');
const UserRepository = require('../repositories/UserRepository');
const AppError = require('../utils/AppError');

const DEMO_USER_HEADER = 'x-demo-user-id';

function parseDemoUserId(value) {
  if (typeof value !== 'string') {
    throw AppError.badRequest('X-Demo-User-Id must be a positive integer');
  }

  const raw = value.trim();
  if (!/^\d+$/.test(raw)) {
    throw AppError.badRequest('X-Demo-User-Id must be a positive integer');
  }

  const id = Number(raw);
  if (!Number.isSafeInteger(id) || id < 1) {
    throw AppError.badRequest('X-Demo-User-Id must be a positive integer');
  }

  return id;
}

/** Resolves and validates the current user for /me, /feed, /swipe and /matches. */
async function resolveCurrentUser(req, res, next) {
  try {
    let currentUserId = environment.currentUserId;
    const hasDemoHeader = Object.hasOwn(req.headers, DEMO_USER_HEADER);
    const headerValue = req.headers[DEMO_USER_HEADER];

    if (environment.isProduction) {
      // Production never accepts a client-selected user id, even if one is forged.
      if (hasDemoHeader) {
        throw new AppError('Demo user switching is disabled', 403);
      }
    } else if (hasDemoHeader) {
      // In development/test, only a validated id from the existing Users table
      // can override CURRENT_USER_ID; arbitrary ids are not accepted.
      currentUserId = parseDemoUserId(headerValue);
    }

    const user = await UserRepository.findById(currentUserId);
    if (!user) throw AppError.notFound('Current user not found');

    req.currentUserId = user.id;
    req.currentUser = user;
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = { DEMO_USER_HEADER, resolveCurrentUser };

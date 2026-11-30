const asyncHandler = require('../utils/asyncHandler');
const environment = require('../config/environment');
const { sequelize } = require('../models');
const UserRepository = require('../repositories/UserRepository');
const SwipeRepository = require('../repositories/SwipeRepository');
const MatchRepository = require('../repositories/MatchRepository');
const AppError = require('../utils/AppError');
const { toFeedProfile } = require('../utils/presentProfile');

function assertDemoUserSwitchingEnabled() {
  if (environment.isProduction) throw new AppError('Demo user switching is disabled', 403);
}

const listDemoUsers = asyncHandler(async (req, res) => {
  assertDemoUserSwitchingEnabled();
  const users = await UserRepository.findDemoUsers();

  res.status(200).json({
    success: true,
    message: 'Demo users retrieved successfully',
    data: { users: users.map(toFeedProfile) },
  });
});

const selectDemoUser = asyncHandler(async (req, res) => {
  assertDemoUserSwitchingEnabled();
  const { userId } = req.validated.body;
  const user = await UserRepository.findById(userId);
  if (!user) throw AppError.notFound('Demo user not found');

  res.status(200).json({
    success: true,
    message: 'Demo user selected successfully',
    data: { user: toFeedProfile(user) },
  });
});

const resetDemoData = asyncHandler(async (req, res) => {
  assertDemoUserSwitchingEnabled();
  const currentUserId = req.currentUserId;
  const transaction = await sequelize.transaction();

  try {
    const deletedSwipes = await SwipeRepository.deleteOutgoingForUser({
      userId: currentUserId,
      transaction,
    });
    const deletedMatches = await MatchRepository.deleteForUser({
      userId: currentUserId,
      transaction,
    });

    await transaction.commit();

    res.status(200).json({
      success: true,
      message: 'Demo data reset successfully',
      data: { deletedSwipes, deletedMatches },
    });
  } catch (error) {
    try {
      await transaction.rollback();
    } catch {
      // Preserve the original database error.
    }
    throw error;
  }
});

module.exports = { listDemoUsers, selectDemoUser, resetDemoData };

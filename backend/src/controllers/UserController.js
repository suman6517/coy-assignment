const asyncHandler = require('../utils/asyncHandler');
const environment = require('../config/environment');
const UserRepository = require('../repositories/UserRepository');
const AppError = require('../utils/AppError');
const { toFeedProfile } = require('../utils/presentProfile');

const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await UserRepository.findById(environment.currentUserId);
  if (!user) throw AppError.notFound('Current user not found');

  res.status(200).json({
    success: true,
    message: 'Current user retrieved successfully',
    data: toFeedProfile(user),
  });
});

module.exports = { getCurrentUser };

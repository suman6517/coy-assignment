const asyncHandler = require('../utils/asyncHandler');
const { toFeedProfile } = require('../utils/presentProfile');

const getCurrentUser = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Current user retrieved successfully',
    data: toFeedProfile(req.currentUser),
  });
});

module.exports = { getCurrentUser };

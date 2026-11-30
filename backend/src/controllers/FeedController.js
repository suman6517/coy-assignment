const asyncHandler = require('../utils/asyncHandler');
const FeedService = require('../services/FeedService');

const getFeed = asyncHandler(async (req, res) => {
  const { limit, offset } = req.validated.query;
  const data = await FeedService.getFeed({
    currentUserId: req.currentUserId,
    limit,
    offset,
  });

  res.status(200).json({
    success: true,
    message: 'Feed retrieved successfully',
    data,
  });
});

module.exports = { getFeed };

const asyncHandler = require('../utils/asyncHandler');
const environment = require('../config/environment');
const SwipeService = require('../services/SwipeService');

const createSwipe = asyncHandler(async (req, res) => {
  const { targetUserId, action } = req.validated.body;
  const result = await SwipeService.recordSwipe({
    currentUserId: environment.currentUserId,
    targetUserId,
    action,
  });

  res.status(201).json({
    success: true,
    message: result.isMatch ? "It's a match!" : 'Swipe recorded successfully',
    data: result,
  });
});

module.exports = { createSwipe };

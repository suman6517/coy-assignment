const asyncHandler = require('../utils/asyncHandler');
const environment = require('../config/environment');
const MatchService = require('../services/MatchService');

const getMatches = asyncHandler(async (req, res) => {
  const { limit, offset } = req.validated.query;
  const data = await MatchService.getMatches({
    currentUserId: environment.currentUserId,
    limit,
    offset,
  });

  res.status(200).json({
    success: true,
    message: 'Matches retrieved successfully',
    data,
  });
});

module.exports = { getMatches };

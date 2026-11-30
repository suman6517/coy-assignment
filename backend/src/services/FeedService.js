const AppError = require('../utils/AppError');
const UserRepository = require('../repositories/UserRepository');
const SwipeRepository = require('../repositories/SwipeRepository');
const { toFeedProfile } = require('../utils/presentProfile');

async function getFeed({ currentUserId, limit, offset }) {
  const currentUser = await UserRepository.findById(currentUserId);
  if (!currentUser) {
    throw AppError.notFound('Current user not found');
  }

  const swipedIds = await SwipeRepository.listTargetIdsBySwiper(currentUserId);
  const excludedIds = [...new Set([currentUserId, ...swipedIds])];

  const candidates = await UserRepository.findFeedCandidates({ excludedIds, limit, offset });

  return {
    profiles: candidates.map(toFeedProfile),
    pagination: { limit, offset },
  };
}

module.exports = { getFeed };

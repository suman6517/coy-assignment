const { sequelize, Sequelize } = require('../models');
const AppError = require('../utils/AppError');
const UserRepository = require('../repositories/UserRepository');
const SwipeRepository = require('../repositories/SwipeRepository');
const MatchRepository = require('../repositories/MatchRepository');
const { isUniqueConstraintError } = require('../utils/dbErrors');

function matchResponse(match, targetUser) {
  return {
    id: match.id,
    user: {
      id: targetUser.id,
      name: targetUser.name,
      image: targetUser.image ?? null,
    },
  };
}

async function recordSwipe({ currentUserId, targetUserId, action }) {
  if (currentUserId === targetUserId) {
    throw AppError.badRequest('You cannot swipe on yourself');
  }

  const transaction = await sequelize.transaction({
    isolationLevel: Sequelize.Transaction.ISOLATION_LEVELS.READ_COMMITTED,
  });

  try {
    const lockedUsers = await UserRepository.lockPair({
      firstUserId: currentUserId,
      secondUserId: targetUserId,
      transaction,
    });
    const currentUser = lockedUsers.find((user) => user.id === currentUserId);
    const targetUser = lockedUsers.find((user) => user.id === targetUserId);

    if (!currentUser) throw AppError.notFound('Current user not found');
    if (!targetUser) throw AppError.notFound('Target user not found');

    const existingSwipe = await SwipeRepository.findByPair({
      swiperId: currentUserId,
      targetId: targetUserId,
      transaction,
    });
    if (existingSwipe) {
      throw AppError.conflict('You have already swiped on this profile');
    }

    await SwipeRepository.create({
      swiperId: currentUserId,
      targetId: targetUserId,
      action,
      transaction,
    });

    let match = null;
    if (action === 'LIKE') {
      const likedBack = await SwipeRepository.hasIncomingLike({
        currentUserId,
        otherUserId: targetUserId,
        transaction,
      });

      if (likedBack) {
        const pair = { firstUserId: currentUserId, secondUserId: targetUserId };

        try {
          match = await MatchRepository.create({ ...pair, transaction });
        } catch (error) {
          if (!isUniqueConstraintError(error)) throw error;
          // A concurrent request may have created the same match first.
          match = await MatchRepository.findByPair({ ...pair, transaction });
        }
      }
    }

    await transaction.commit();

    const result = { isMatch: Boolean(match) };
    if (match) result.match = matchResponse(match, targetUser);
    return result;
  } catch (error) {
    try {
      await transaction.rollback();
    } catch {
      // Preserve the original failure if the transaction was already closed.
    }
    throw error;
  }
}

module.exports = { recordSwipe };

const { Swipe } = require('../models');

async function findByPair({ swiperId, targetId, transaction }) {
  return Swipe.findOne({ where: { swiperId, targetId }, transaction });
}

async function create({ swiperId, targetId, action, transaction }) {
  return Swipe.create({ swiperId, targetId, action }, { transaction });
}

/** Whether `otherUserId` already liked the current user (the reverse swipe). */
async function hasIncomingLike({ currentUserId, otherUserId, transaction }) {
  const swipe = await Swipe.findOne({
    where: {
      swiperId: otherUserId,
      targetId: currentUserId,
      action: 'LIKE',
    },
    transaction,
  });
  return Boolean(swipe);
}

async function listTargetIdsBySwiper(swiperId) {
  const rows = await Swipe.findAll({
    attributes: ['targetId'],
    where: { swiperId },
    raw: true,
  });
  return rows.map((row) => row.targetId);
}

/** Deletes only swipes authored by this user; incoming swipes are untouched. */
async function deleteOutgoingForUser({ userId, transaction }) {
  return Swipe.destroy({ where: { swiperId: userId }, transaction });
}

module.exports = {
  findByPair,
  create,
  hasIncomingLike,
  listTargetIdsBySwiper,
  deleteOutgoingForUser,
};

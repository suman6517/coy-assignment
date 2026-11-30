const { Op } = require('sequelize');
const { Match } = require('../models');

const SAFE_USER_FIELDS = ['id', 'name', 'age', 'image', 'city', 'bio', 'interests'];

/** Matches are always stored with the smaller id first. */
function canonicalPair(firstId, secondId) {
  return firstId < secondId ? [firstId, secondId] : [secondId, firstId];
}

async function findByPair({ firstUserId, secondUserId, transaction }) {
  const [userOneId, userTwoId] = canonicalPair(firstUserId, secondUserId);
  return Match.findOne({ where: { userOneId, userTwoId }, transaction });
}

async function create({ firstUserId, secondUserId, transaction }) {
  const [userOneId, userTwoId] = canonicalPair(firstUserId, secondUserId);
  return Match.create({ userOneId, userTwoId }, { transaction });
}

async function findForUser({ userId, limit, offset }) {
  return Match.findAll({
    where: {
      [Op.or]: [{ userOneId: userId }, { userTwoId: userId }],
    },
    include: [
      { association: 'userOne', attributes: SAFE_USER_FIELDS },
      { association: 'userTwo', attributes: SAFE_USER_FIELDS },
    ],
    order: [
      ['createdAt', 'DESC'],
      ['id', 'DESC'],
    ],
    limit,
    offset,
  });
}

/** Deletes matches involving this user without changing the other user's swipes. */
async function deleteForUser({ userId, transaction }) {
  return Match.destroy({
    where: { [Op.or]: [{ userOneId: userId }, { userTwoId: userId }] },
    transaction,
  });
}

module.exports = { canonicalPair, findByPair, create, findForUser, deleteForUser };

const { Op } = require('sequelize');
const { User } = require('../models');

const SAFE_FIELDS = [
  'id',
  'name',
  'age',
  'image',
  'bio',
  'city',
  'college',
  'interests',
];

async function findById(id, transaction) {
  return User.findByPk(id, { transaction });
}

async function findByIds(ids, transaction) {
  return User.findAll({ where: { id: ids }, transaction });
}

async function findDemoUsers() {
  return User.findAll({ attributes: SAFE_FIELDS, order: [['id', 'ASC']] });
}

/**
 * Locks both user rows in ascending id order. Every swipe transaction uses the
 * same order, so opposite-direction likes for one pair cannot deadlock and must
 * run one after the other.
 */
async function lockPair({ firstUserId, secondUserId, transaction }) {
  const ids = [firstUserId, secondUserId].sort((a, b) => a - b);
  return User.findAll({
    where: { id: { [Op.in]: ids } },
    order: [['id', 'ASC']],
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
}

async function findFeedCandidates({ excludedIds, limit, offset }) {
  return User.findAll({
    attributes: SAFE_FIELDS,
    where: excludedIds.length ? { id: { [Op.notIn]: excludedIds } } : undefined,
    order: [['id', 'ASC']],
    limit,
    offset,
  });
}

module.exports = {
  findById,
  findByIds,
  findDemoUsers,
  lockPair,
  findFeedCandidates,
};

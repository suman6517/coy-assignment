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

async function findFeedCandidates({ excludedIds, limit, offset }) {
  return User.findAll({
    attributes: SAFE_FIELDS,
    where: excludedIds.length ? { id: { [Op.notIn]: excludedIds } } : undefined,
    order: [['id', 'ASC']],
    limit,
    offset,
  });
}

module.exports = { findById, findByIds, findFeedCandidates };

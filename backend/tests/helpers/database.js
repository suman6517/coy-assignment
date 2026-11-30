const { sequelize, User, Swipe, Match } = require('../../src/models');
const { currentUser, profiles } = require('../../src/data/seedProfiles');

const DEFAULT_PROFILE_IDS = [2, 3, 4, 5, 6];

function toUserRow(profile) {
  return {
    id: profile.id,
    name: profile.name,
    age: profile.age,
    image: profile.image,
    bio: profile.bio,
    city: profile.city,
    college: profile.college ?? null,
    interests: profile.interests,
  };
}

async function resetDatabase(profileIds = DEFAULT_PROFILE_IDS) {
  for (const table of ['Matches', 'Swipes', 'Users']) {
    await sequelize.query(`DELETE FROM \`${table}\``);
  }

  const users = [
    toUserRow(currentUser),
    ...profiles.filter((p) => profileIds.includes(p.id)).map(toUserRow),
  ];
  await User.bulkCreate(users);
}

async function addProfile(profileId) {
  const profile = profiles.find((item) => item.id === profileId);
  if (!profile) throw new Error(`Unknown seed profile: ${profileId}`);
  return User.create(toUserRow(profile));
}

async function addSwipe({ swiperId, targetId, action }) {
  return Swipe.create({ swiperId, targetId, action });
}

async function addMatch({ userOneId, userTwoId }) {
  return Match.create({ userOneId, userTwoId });
}

async function count(table, where) {
  const model = { Swipes: Swipe, Matches: Match }[table];
  return model.count({ where });
}

module.exports = { resetDatabase, addProfile, addSwipe, addMatch, count };

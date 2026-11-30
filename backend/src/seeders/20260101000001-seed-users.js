const { currentUser, profiles } = require('../data/seedProfiles');

const timestamp = new Date();
const users = [currentUser, ...profiles].map((profile) => ({
  id: profile.id,
  name: profile.name,
  age: profile.age,
  image: profile.image,
  bio: profile.bio,
  city: profile.city,
  college: profile.college ?? null,
  interests: JSON.stringify(profile.interests),
  createdAt: timestamp,
  updatedAt: timestamp,
}));

const seededIds = users.map((user) => user.id);

module.exports = {
  async up(queryInterface) {
    // INSERT IGNORE: existing profiles and any user interactions stay untouched.
    await queryInterface.bulkInsert('Users', users, { ignoreDuplicates: true });
  },

  async down(queryInterface) {
    // Undoing a seed removes its data; no unrelated users are affected.
    await queryInterface.sequelize.query(
      'DELETE FROM `Swipes` WHERE `swiperId` IN (:ids) OR `targetId` IN (:ids)',
      { replacements: { ids: seededIds } },
    );
    await queryInterface.sequelize.query(
      'DELETE FROM `Matches` WHERE `userOneId` IN (:ids) OR `userTwoId` IN (:ids)',
      { replacements: { ids: seededIds } },
    );
    await queryInterface.bulkDelete('Users', { id: seededIds });
  },
};

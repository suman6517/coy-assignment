const { currentUser, profiles } = require('../data/seedProfiles');

const timestamp = new Date();
const incomingLikes = profiles
  .filter((profile) => profile.likedYou)
  .map((profile) => ({
    swiperId: profile.id,
    targetId: currentUser.id,
    action: 'LIKE',
    createdAt: timestamp,
    updatedAt: timestamp,
  }));

module.exports = {
  async up(queryInterface) {
    // A unique (swiperId, targetId) constraint plus INSERT IGNORE keeps this
    // seeder idempotent and never rewrites a swipe already made by the user.
    await queryInterface.bulkInsert('Swipes', incomingLikes, {
      ignoreDuplicates: true,
    });
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('Swipes', {
      swiperId: incomingLikes.map((like) => like.swiperId),
      targetId: currentUser.id,
      action: 'LIKE',
    });
  },
};

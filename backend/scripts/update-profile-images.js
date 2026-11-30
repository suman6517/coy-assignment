const { sequelize } = require('../src/models');
const { profiles } = require('../src/data/seedProfiles');

async function main() {
  for (const profile of profiles) {
    await sequelize.query('UPDATE `Users` SET `image` = :image WHERE `id` = :id', {
      replacements: { image: profile.image, id: profile.id },
    });
  }

  console.log(`Updated image URLs for ${profiles.length} demo profiles; current user untouched.`);
}

main()
  .then(() => sequelize.close())
  .catch(async (error) => {
    console.error('Could not update profile images:', error.message);
    await sequelize.close();
    process.exitCode = 1;
  });

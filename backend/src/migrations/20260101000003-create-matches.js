module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Matches', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      userOneId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      userTwoId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    await queryInterface.addConstraint('Matches', {
      fields: ['userOneId', 'userTwoId'],
      type: 'unique',
      name: 'matches_user_one_two_unique',
    });
    await queryInterface.addIndex('Matches', ['userTwoId'], {
      name: 'matches_user_two_idx',
    });
    // Same MySQL restriction as Swipes: enforce canonical order with triggers.
    await queryInterface.sequelize.query(`
      CREATE TRIGGER \`matches_canonical_insert\` BEFORE INSERT ON \`Matches\`
      FOR EACH ROW
      BEGIN
        IF NEW.\`userOneId\` >= NEW.\`userTwoId\` THEN
          SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Match ids must be stored in ascending order';
        END IF;
      END
    `);
    await queryInterface.sequelize.query(`
      CREATE TRIGGER \`matches_canonical_update\` BEFORE UPDATE ON \`Matches\`
      FOR EACH ROW
      BEGIN
        IF NEW.\`userOneId\` >= NEW.\`userTwoId\` THEN
          SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Match ids must be stored in ascending order';
        END IF;
      END
    `);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('Matches');
  },
};

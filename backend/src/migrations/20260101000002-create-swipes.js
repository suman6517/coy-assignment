module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Swipes', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      swiperId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      targetId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      action: { type: Sequelize.ENUM('LIKE', 'PASS'), allowNull: false },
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

    await queryInterface.addConstraint('Swipes', {
      fields: ['swiperId', 'targetId'],
      type: 'unique',
      name: 'swipes_swiper_target_unique',
    });
    await queryInterface.addIndex('Swipes', ['targetId'], {
      name: 'swipes_target_idx',
    });
    // MySQL 8.4 disallows CHECK on columns that are part of a foreign key, so
    // triggers are the database-level defence against self-swipes.
    await queryInterface.sequelize.query(`
      CREATE TRIGGER \`swipes_no_self_insert\` BEFORE INSERT ON \`Swipes\`
      FOR EACH ROW
      BEGIN
        IF NEW.\`swiperId\` = NEW.\`targetId\` THEN
          SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'A user cannot swipe on themselves';
        END IF;
      END
    `);
    await queryInterface.sequelize.query(`
      CREATE TRIGGER \`swipes_no_self_update\` BEFORE UPDATE ON \`Swipes\`
      FOR EACH ROW
      BEGIN
        IF NEW.\`swiperId\` = NEW.\`targetId\` THEN
          SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'A user cannot swipe on themselves';
        END IF;
      END
    `);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('Swipes');
  },
};

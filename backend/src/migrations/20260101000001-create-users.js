module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Users', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      name: { type: Sequelize.STRING(120), allowNull: false },
      age: { type: Sequelize.INTEGER, allowNull: false },
      image: { type: Sequelize.STRING(500), allowNull: true },
      bio: { type: Sequelize.TEXT, allowNull: true },
      city: { type: Sequelize.STRING(150), allowNull: true },
      college: { type: Sequelize.STRING(150), allowNull: true },
      interests: { type: Sequelize.JSON, allowNull: false },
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
  },

  async down(queryInterface) {
    await queryInterface.dropTable('Users');
  },
};

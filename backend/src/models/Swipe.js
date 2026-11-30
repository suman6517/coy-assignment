module.exports = (sequelize, DataTypes) => {
  const Swipe = sequelize.define(
    'Swipe',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      swiperId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
      },
      targetId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
      },
      action: {
        type: DataTypes.ENUM('LIKE', 'PASS'),
        allowNull: false,
      },
    },
    {
      tableName: 'Swipes',
      indexes: [
        {
          name: 'swipes_swiper_target_unique',
          unique: true,
          fields: ['swiperId', 'targetId'],
        },
        { name: 'swipes_target_idx', fields: ['targetId'] },
      ],
      validate: {
        notSelfSwipe() {
          if (this.swiperId !== null && this.swiperId === this.targetId) {
            throw new Error('A user cannot swipe on themselves');
          }
        },
      },
    },
  );

  Swipe.associate = (models) => {
    Swipe.belongsTo(models.User, { as: 'swiper', foreignKey: 'swiperId' });
    Swipe.belongsTo(models.User, { as: 'target', foreignKey: 'targetId' });
  };

  return Swipe;
};

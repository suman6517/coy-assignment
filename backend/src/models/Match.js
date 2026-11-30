module.exports = (sequelize, DataTypes) => {
  const Match = sequelize.define(
    'Match',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      userOneId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
      },
      userTwoId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
      },
    },
    {
      tableName: 'Matches',
      indexes: [
        {
          name: 'matches_user_one_two_unique',
          unique: true,
          fields: ['userOneId', 'userTwoId'],
        },
        { name: 'matches_user_two_idx', fields: ['userTwoId'] },
      ],
      validate: {
        differentUsers() {
          if (this.userOneId !== null && this.userOneId === this.userTwoId) {
            throw new Error('A match requires two different users');
          }
        },
      },
    },
  );

  Match.associate = (models) => {
    Match.belongsTo(models.User, { as: 'userOne', foreignKey: 'userOneId' });
    Match.belongsTo(models.User, { as: 'userTwo', foreignKey: 'userTwoId' });
  };

  return Match;
};

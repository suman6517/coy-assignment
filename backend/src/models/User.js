module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    'User',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING(120),
        allowNull: false,
        validate: { notEmpty: true },
      },
      age: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: { min: 18, max: 120 },
      },
      image: { type: DataTypes.STRING(500), allowNull: true },
      bio: { type: DataTypes.TEXT, allowNull: true },
      city: { type: DataTypes.STRING(150), allowNull: true },
      college: { type: DataTypes.STRING(150), allowNull: true },
      interests: { type: DataTypes.JSON, allowNull: false },
    },
    { tableName: 'Users' },
  );

  User.associate = (models) => {
    User.hasMany(models.Swipe, { as: 'outgoingSwipes', foreignKey: 'swiperId' });
    User.hasMany(models.Swipe, { as: 'incomingSwipes', foreignKey: 'targetId' });
    User.hasMany(models.Match, { as: 'matchesAsFirst', foreignKey: 'userOneId' });
    User.hasMany(models.Match, { as: 'matchesAsSecond', foreignKey: 'userTwoId' });
  };

  return User;
};

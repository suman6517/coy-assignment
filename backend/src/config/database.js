const { Sequelize } = require('sequelize');
const environment = require('./environment');

const sequelize = new Sequelize({
  dialect: 'mysql',
  host: environment.db.host,
  port: environment.db.port,
  database: environment.db.name,
  username: environment.db.user,
  password: environment.db.password,
  logging: false,
  // Local MySQL 8.4 root uses caching_sha2_password without TLS.
  dialectOptions: { allowPublicKeyRetrieval: true },
  timezone: '+00:00',
  pool: { max: 10, min: 0, idle: 10000, acquire: 30000 },
  define: {
    timestamps: true,
    underscored: false,
  },
});

module.exports = sequelize;

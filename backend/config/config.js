/**
 * Sequelize CLI configuration.
 *
 * config.json keeps non-secret per-environment settings. Credentials are read
 * from the environment here so no password is stored in the repository.
 */
const path = require('node:path');
const dotenv = require('dotenv');
const baseConfig = require('./config.json');

dotenv.config({ path: path.join(__dirname, '..', '.env'), quiet: true });

function connectionFor(environment) {
  const database =
    environment === 'test'
      ? process.env.DB_NAME_TEST || 'coy_discover_test'
      : process.env.DB_NAME;

  return {
    ...baseConfig[environment],
    dialectOptions: { allowPublicKeyRetrieval: true },
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database,
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD ?? '',
  };
}

module.exports = {
  development: connectionFor('development'),
  test: connectionFor('test'),
  production: connectionFor('production'),
};

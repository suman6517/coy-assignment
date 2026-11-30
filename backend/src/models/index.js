const fs = require('node:fs');
const path = require('node:path');
const { Sequelize } = require('sequelize');
const sequelize = require('../config/database');

const models = {};

fs.readdirSync(__dirname)
  .filter((file) => file !== 'index.js' && file.endsWith('.js'))
  .forEach((file) => {
    const model = require(path.join(__dirname, file))(sequelize, Sequelize.DataTypes);
    models[model.name] = model;
  });

Object.values(models).forEach((model) => model.associate?.(models));

module.exports = { ...models, sequelize, Sequelize };

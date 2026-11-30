require('./env');

const path = require('node:path');
const { execFileSync } = require('node:child_process');
const mysql = require('mysql2/promise');
const environment = require('../src/config/environment');

module.exports = async () => {
  const connection = await mysql.createConnection({
    host: environment.db.host,
    port: environment.db.port,
    user: environment.db.user,
    password: environment.db.password,
    allowPublicKeyRetrieval: true,
  });

  try {
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${environment.db.name}\``);
  } finally {
    await connection.end();
  }

  const cli = path.join(__dirname, '..', 'node_modules', 'sequelize-cli', 'lib', 'sequelize');
  const cwd = path.join(__dirname, '..');
  const runCli = (command) =>
    execFileSync(process.execPath, [cli, command], {
      cwd,
      env: process.env,
      stdio: 'pipe',
    });

  // Start every run from an empty test schema built by the real migrations.
  try {
    runCli('db:migrate:undo:all');
  } catch {
    // No migration history yet on a fresh test database.
  }
  runCli('db:migrate');
};

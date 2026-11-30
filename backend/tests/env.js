// Isolate tests from the development database before any config module loads.
const testDatabase = process.env.DB_NAME_TEST || 'coy_discover_test';

process.env.NODE_ENV = 'test';
process.env.DB_NAME = testDatabase;
process.env.DB_NAME_TEST = testDatabase;
process.env.CURRENT_USER_ID = process.env.CURRENT_USER_ID || '1';

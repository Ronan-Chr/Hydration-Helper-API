const { Sequelize } = require('sequelize');
require('dotenv').config();

// Use the test database when running tests so the development data is not touched
// If a name is not set (like on a new Render service), use the default file name
const dbName = process.env.NODE_ENV === 'test'
    ? process.env.DB_TEST_NAME || 'hydration_test.db'
    : process.env.DB_NAME || 'hydration.db';

// Initialize database connection
const db = new Sequelize({
    dialect: 'sqlite',
    storage: `database/${dbName}`,
    logging: false
});

module.exports = db;

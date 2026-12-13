const { Sequelize } = require('sequelize');
require('dotenv').config();

// Use the test database when running tests so the development data is not touched
const dbName = process.env.NODE_ENV === 'test' ? process.env.DB_TEST_NAME : process.env.DB_NAME;

// Initialize database connection
const db = new Sequelize({
    dialect: 'sqlite',
    storage: `database/${dbName}` || 'database/hydration.db',
    logging: false
});

module.exports = db;

const { DataTypes } = require('sequelize');
const db = require('../connection');

// UserCondition Model (links users to the conditions they have)
const UserCondition = db.define('UserCondition', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    }
});

module.exports = UserCondition;

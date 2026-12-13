const { DataTypes } = require('sequelize');
const db = require('../connection');

// Reminder Model
const Reminder = db.define('Reminder', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    time: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            is: /^([01]\d|2[0-3]):[0-5]\d$/
        }
    },
    message: {
        type: DataTypes.STRING,
        defaultValue: 'Time to drink some water!'
    },
    isEnabled: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    }
});

module.exports = Reminder;

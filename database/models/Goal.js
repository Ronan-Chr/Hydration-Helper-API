const { DataTypes } = require('sequelize');
const db = require('../connection');

// Goal Model
const Goal = db.define('Goal', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    dailyGoalMl: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            isInt: true,
            min: 500,
            max: 10000
        }
    },
    reminderIntervalMinutes: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 60,
        validate: {
            isInt: true,
            min: 15,
            max: 480
        }
    }
});

module.exports = Goal;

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
            isInt: { msg: 'dailyGoalMl must be a whole number' },
            min: { args: [500], msg: 'dailyGoalMl must be at least 500' },
            max: { args: [10000], msg: 'dailyGoalMl cannot be more than 10000' }
        }
    },
    reminderIntervalMinutes: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 60,
        validate: {
            isInt: { msg: 'reminderIntervalMinutes must be a whole number' },
            min: { args: [15], msg: 'reminderIntervalMinutes must be at least 15' },
            max: { args: [480], msg: 'reminderIntervalMinutes cannot be more than 480' }
        }
    }
});

module.exports = Goal;

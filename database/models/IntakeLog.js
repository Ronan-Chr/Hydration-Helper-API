const { DataTypes } = require('sequelize');
const db = require('../connection');

// IntakeLog Model
const IntakeLog = db.define('IntakeLog', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    amountMl: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            isInt: { msg: 'amountMl must be a whole number' },
            min: { args: [1], msg: 'amountMl must be at least 1' },
            max: { args: [5000], msg: 'amountMl cannot be more than 5000' }
        }
    },
    loggedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
        validate: {
            isDate: { msg: 'loggedAt must be a valid date' }
        }
    }
});

module.exports = IntakeLog;

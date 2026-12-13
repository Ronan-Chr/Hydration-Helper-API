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
            isInt: true,
            min: 1,
            max: 5000
        }
    },
    loggedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
});

module.exports = IntakeLog;

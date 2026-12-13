const { DataTypes } = require('sequelize');
const db = require('../connection');

// Log Model
const Log = db.define('Log', {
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
    drinkType: {
        type: DataTypes.STRING,
        defaultValue: 'water',
        validate: {
            isIn: [['water', 'tea', 'coffee', 'juice', 'milk', 'other']]
        }
    },
    loggedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
});

module.exports = Log;

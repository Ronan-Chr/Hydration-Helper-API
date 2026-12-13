const { DataTypes } = require('sequelize');
const db = require('../connection');

// User Model
const User = db.define('User', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    username: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            notEmpty: true
        }
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true
        }
    },
    weightKg: {
        type: DataTypes.FLOAT,
        allowNull: false,
        validate: {
            min: 20,
            max: 400
        }
    },
    age: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            isInt: true,
            min: 1,
            max: 120
        }
    },
    activityLevel: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'moderate',
        validate: {
            isIn: [['sedentary', 'light', 'moderate', 'active', 'very_active']]
        }
    },
    climate: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'temperate',
        validate: {
            isIn: [['cold', 'temperate', 'hot', 'humid']]
        }
    }
});

module.exports = User;

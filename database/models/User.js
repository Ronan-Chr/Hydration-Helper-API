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
            notEmpty: { msg: 'username cannot be empty' }
        }
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: { msg: 'email must be a valid email address' }
        }
    },
    weightKg: {
        type: DataTypes.FLOAT,
        allowNull: false,
        validate: {
            isFloat: { msg: 'weightKg must be a number' },
            min: { args: [20], msg: 'weightKg must be at least 20' },
            max: { args: [400], msg: 'weightKg cannot be more than 400' }
        }
    },
    age: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            isInt: { msg: 'age must be a whole number' },
            min: { args: [1], msg: 'age must be at least 1' },
            max: { args: [120], msg: 'age cannot be more than 120' }
        }
    },
    activityLevel: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'moderate',
        validate: {
            isIn: {
                args: [['sedentary', 'light', 'moderate', 'active', 'very_active']],
                msg: 'activityLevel must be sedentary, light, moderate, active, or very_active'
            }
        }
    },
    climate: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'temperate',
        validate: {
            isIn: {
                args: [['cold', 'temperate', 'hot', 'humid']],
                msg: 'climate must be cold, temperate, hot, or humid'
            }
        }
    }
});

module.exports = User;

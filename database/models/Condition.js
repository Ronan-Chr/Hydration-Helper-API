const { DataTypes } = require('sequelize');
const db = require('../connection');

// Condition Model
const Condition = db.define('Condition', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            notEmpty: { msg: 'name cannot be empty' }
        }
    },
    adjustmentType: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            isIn: {
                args: [['multiplier', 'flat']],
                msg: 'adjustmentType must be multiplier or flat'
            }
        }
    },
    adjustmentValue: {
        type: DataTypes.FLOAT,
        allowNull: false,
        validate: {
            isFloat: { msg: 'adjustmentValue must be a number' }
        }
    },
    sourceUrl: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            isUrl: { msg: 'sourceUrl must be a valid URL' }
        }
    },
    requiresDoctor: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }
});

module.exports = Condition;

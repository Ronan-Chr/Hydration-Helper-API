const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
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
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notNull: { msg: 'password is required' },
            // bcrypt only uses the first 72 characters of a password
            len: { args: [8, 72], msg: 'password must be 8 to 72 characters' }
        }
    },
    role: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'user',
        validate: {
            isIn: {
                args: [['user', 'admin']],
                msg: 'role must be user or admin'
            }
        }
    },
    // Goes up by 1 on logout, which makes every older login token stop working
    tokenVersion: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
    }
}, {
    hooks: {
        // Hash the password before saving it, so the real password is never stored
        beforeCreate: async (user) => {
            user.password = await bcrypt.hash(user.password, 10);
        },
        beforeUpdate: async (user) => {
            if (user.changed('password')) {
                user.password = await bcrypt.hash(user.password, 10);
            }
        }
    }
});

// Never send the password hash (or token version) back in a response
User.prototype.toJSON = function () {
    const values = { ...this.get() };
    delete values.password;
    delete values.tokenVersion;
    return values;
};

module.exports = User;

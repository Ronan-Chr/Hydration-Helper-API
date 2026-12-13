const db = require('./connection');
const User = require('./models/User');
const Condition = require('./models/Condition');
const UserCondition = require('./models/UserCondition');
const IntakeLog = require('./models/IntakeLog');
const Goal = require('./models/Goal');

// Define Relationships

// One user has one goal
User.hasOne(Goal, { foreignKey: { name: 'userId', allowNull: false, unique: true }, onDelete: 'CASCADE' });
Goal.belongsTo(User, { foreignKey: { name: 'userId', allowNull: false, unique: true } });

// One user has many intake logs
User.hasMany(IntakeLog, { foreignKey: { name: 'userId', allowNull: false }, onDelete: 'CASCADE' });
IntakeLog.belongsTo(User, { foreignKey: { name: 'userId', allowNull: false } });

// Users and conditions are many-to-many through UserCondition
User.belongsToMany(Condition, { through: UserCondition, foreignKey: 'userId' });
Condition.belongsToMany(User, { through: UserCondition, foreignKey: 'conditionId' });
UserCondition.belongsTo(User, { foreignKey: 'userId' });
UserCondition.belongsTo(Condition, { foreignKey: 'conditionId' });

// Create the database and tables
async function setupDatabase() {
    try {
        await db.authenticate();
        console.log('Connection to database established successfully.');

        await db.sync({ force: true });
        console.log('Database file created at:', db.options.storage);

        await db.close();
    } catch (error) {
        console.error('Unable to connect to the database:', error);
    }
}

// Run setup if this file is executed directly
if (require.main === module) {
    setupDatabase();
}

module.exports = {
    db,
    User,
    Condition,
    UserCondition,
    IntakeLog,
    Goal
};

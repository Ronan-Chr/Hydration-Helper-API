const db = require('./connection');
const User = require('./models/User');
const Goal = require('./models/Goal');
const Log = require('./models/Log');
const Reminder = require('./models/Reminder');

// Define Relationships
User.hasMany(Goal, { foreignKey: { name: 'userId', allowNull: false }, onDelete: 'CASCADE' });
Goal.belongsTo(User, { foreignKey: { name: 'userId', allowNull: false } });

User.hasMany(Log, { foreignKey: { name: 'userId', allowNull: false }, onDelete: 'CASCADE' });
Log.belongsTo(User, { foreignKey: { name: 'userId', allowNull: false } });

User.hasMany(Reminder, { foreignKey: { name: 'userId', allowNull: false }, onDelete: 'CASCADE' });
Reminder.belongsTo(User, { foreignKey: { name: 'userId', allowNull: false } });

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
    Goal,
    Log,
    Reminder
};

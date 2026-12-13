const { db, User, Goal, Log, Reminder } = require('./setup');

async function seedDatabase() {
    try {
        // Force sync to reset database
        await db.sync({ force: true });
        console.log('Database reset successfully.');

        // Create sample users
        const users = await User.bulkCreate([
            {
                name: 'Maya Patel',
                email: 'maya.patel@example.com'
            },
            {
                name: 'Jordan Lee',
                email: 'jordan.lee@example.com'
            },
            {
                name: 'Sofia Martinez',
                email: 'sofia.martinez@example.com'
            },
            {
                name: 'Ethan Brooks',
                email: 'ethan.brooks@example.com'
            },
            {
                name: 'Aisha Johnson',
                email: 'aisha.johnson@example.com'
            }
        ]);

        // Create sample goals
        await Goal.bulkCreate([
            // Maya's goals
            {
                dailyGoalMl: 2000,
                startDate: '2026-11-01',
                isActive: false,
                userId: users[0].id
            },
            {
                dailyGoalMl: 2500,
                startDate: '2026-12-01',
                isActive: true,
                userId: users[0].id
            },

            // Jordan's goals
            {
                dailyGoalMl: 3000,
                startDate: '2026-11-15',
                isActive: true,
                userId: users[1].id
            },

            // Sofia's goals
            {
                dailyGoalMl: 1800,
                startDate: '2026-10-20',
                isActive: false,
                userId: users[2].id
            },
            {
                dailyGoalMl: 2200,
                startDate: '2026-12-05',
                isActive: true,
                userId: users[2].id
            },

            // Ethan's goals
            {
                dailyGoalMl: 3500,
                startDate: '2026-12-01',
                isActive: true,
                userId: users[3].id
            },

            // Aisha's goals
            {
                dailyGoalMl: 2000,
                startDate: '2026-12-10',
                isActive: true,
                userId: users[4].id
            }
        ]);

        // Create sample drink logs
        await Log.bulkCreate([
            // Maya's logs
            {
                amountMl: 500,
                drinkType: 'water',
                loggedAt: '2026-12-12T08:15:00Z',
                userId: users[0].id
            },
            {
                amountMl: 250,
                drinkType: 'coffee',
                loggedAt: '2026-12-12T09:30:00Z',
                userId: users[0].id
            },
            {
                amountMl: 750,
                drinkType: 'water',
                loggedAt: '2026-12-12T13:00:00Z',
                userId: users[0].id
            },
            {
                amountMl: 350,
                drinkType: 'tea',
                loggedAt: '2026-12-12T16:45:00Z',
                userId: users[0].id
            },
            {
                amountMl: 500,
                drinkType: 'water',
                loggedAt: '2026-12-12T20:10:00Z',
                userId: users[0].id
            },

            // Jordan's logs
            {
                amountMl: 1000,
                drinkType: 'water',
                loggedAt: '2026-12-12T07:00:00Z',
                userId: users[1].id
            },
            {
                amountMl: 500,
                drinkType: 'juice',
                loggedAt: '2026-12-12T12:20:00Z',
                userId: users[1].id
            },
            {
                amountMl: 750,
                drinkType: 'water',
                loggedAt: '2026-12-12T17:30:00Z',
                userId: users[1].id
            },
            {
                amountMl: 600,
                drinkType: 'other',
                loggedAt: '2026-12-12T18:45:00Z',
                userId: users[1].id
            },

            // Sofia's logs
            {
                amountMl: 300,
                drinkType: 'tea',
                loggedAt: '2026-12-12T08:00:00Z',
                userId: users[2].id
            },
            {
                amountMl: 500,
                drinkType: 'water',
                loggedAt: '2026-12-12T11:15:00Z',
                userId: users[2].id
            },
            {
                amountMl: 250,
                drinkType: 'milk',
                loggedAt: '2026-12-12T15:00:00Z',
                userId: users[2].id
            },
            {
                amountMl: 500,
                drinkType: 'water',
                loggedAt: '2026-12-12T19:30:00Z',
                userId: users[2].id
            },

            // Ethan's logs
            {
                amountMl: 1000,
                drinkType: 'water',
                loggedAt: '2026-12-12T06:30:00Z',
                userId: users[3].id
            },
            {
                amountMl: 350,
                drinkType: 'coffee',
                loggedAt: '2026-12-12T08:45:00Z',
                userId: users[3].id
            },
            {
                amountMl: 1000,
                drinkType: 'water',
                loggedAt: '2026-12-12T12:00:00Z',
                userId: users[3].id
            },
            {
                amountMl: 750,
                drinkType: 'water',
                loggedAt: '2026-12-12T16:00:00Z',
                userId: users[3].id
            },
            {
                amountMl: 500,
                drinkType: 'other',
                loggedAt: '2026-12-12T19:00:00Z',
                userId: users[3].id
            },

            // Aisha's logs
            {
                amountMl: 400,
                drinkType: 'water',
                loggedAt: '2026-12-12T09:00:00Z',
                userId: users[4].id
            },
            {
                amountMl: 250,
                drinkType: 'coffee',
                loggedAt: '2026-12-12T10:30:00Z',
                userId: users[4].id
            },
            {
                amountMl: 500,
                drinkType: 'water',
                loggedAt: '2026-12-12T14:15:00Z',
                userId: users[4].id
            },
            {
                amountMl: 300,
                drinkType: 'juice',
                loggedAt: '2026-12-12T18:00:00Z',
                userId: users[4].id
            }
        ]);

        // Create sample reminders
        await Reminder.bulkCreate([
            // Maya's reminders
            {
                time: '08:00',
                message: 'Start the day with a glass of water',
                isEnabled: true,
                userId: users[0].id
            },
            {
                time: '12:30',
                message: 'Refill your bottle at lunch',
                isEnabled: true,
                userId: users[0].id
            },
            {
                time: '16:00',
                message: 'Afternoon water break',
                isEnabled: true,
                userId: users[0].id
            },

            // Jordan's reminders
            {
                time: '07:00',
                message: 'Drink 1 liter before work',
                isEnabled: true,
                userId: users[1].id
            },
            {
                time: '17:00',
                message: 'Hydrate before the gym',
                isEnabled: true,
                userId: users[1].id
            },

            // Sofia's reminders
            {
                time: '10:00',
                message: 'Time to drink some water!',
                isEnabled: true,
                userId: users[2].id
            },
            {
                time: '15:00',
                message: 'Have a glass of water instead of coffee',
                isEnabled: false,
                userId: users[2].id
            },

            // Ethan's reminders
            {
                time: '06:30',
                message: 'Morning water before your run',
                isEnabled: true,
                userId: users[3].id
            },
            {
                time: '11:00',
                message: 'Halfway to your goal?',
                isEnabled: true,
                userId: users[3].id
            },
            {
                time: '20:00',
                message: 'Last glass of the day',
                isEnabled: true,
                userId: users[3].id
            },

            // Aisha's reminders
            {
                time: '09:30',
                message: 'Time to drink some water!',
                isEnabled: true,
                userId: users[4].id
            },
            {
                time: '14:00',
                message: 'Keep your bottle on your desk',
                isEnabled: true,
                userId: users[4].id
            }
        ]);

        console.log('Database seeded successfully!');
        console.log('Sample users created:');
        users.forEach(user => console.log(`- ${user.name} (${user.email})`));
        console.log('Total goals created:', await Goal.count());
        console.log('Total logs created:', await Log.count());
        console.log('Total reminders created:', await Reminder.count());

    } catch (error) {
        console.error('Error seeding database:', error);
    } finally {
        await db.close();
    }
}

seedDatabase();

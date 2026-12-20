const { db, User, Condition, UserCondition, IntakeLog, Goal } = require('./setup');

// Password for the sample users. Locally it is password123.
// On Render, set SEED_PASSWORD so the public admin account has a secret password.
const SAMPLE_PASSWORD = process.env.SEED_PASSWORD || 'password123';

async function seedDatabase() {
    try {
        // Force sync to reset database
        await db.sync({ force: true });
        console.log('Database reset successfully.');

        // Create sample users
        // Every sample user gets the same password (the User model hashes it)
        // The last user is an admin
        const users = await User.bulkCreate([
            {
                username: 'maya_patel',
                email: 'maya.patel@example.com',
                password: SAMPLE_PASSWORD,
                weightKg: 62.5,
                age: 28,
                activityLevel: 'active',
                climate: 'temperate'
            },
            {
                username: 'jordan_lee',
                email: 'jordan.lee@example.com',
                password: SAMPLE_PASSWORD,
                weightKg: 84.0,
                age: 34,
                activityLevel: 'very_active',
                climate: 'hot'
            },
            {
                username: 'sofia_martinez',
                email: 'sofia.martinez@example.com',
                password: SAMPLE_PASSWORD,
                weightKg: 58.2,
                age: 31,
                activityLevel: 'light',
                climate: 'humid'
            },
            {
                username: 'ethan_brooks',
                email: 'ethan.brooks@example.com',
                password: SAMPLE_PASSWORD,
                weightKg: 91.4,
                age: 45,
                activityLevel: 'moderate',
                climate: 'cold'
            },
            {
                username: 'aisha_johnson',
                email: 'aisha.johnson@example.com',
                password: SAMPLE_PASSWORD,
                weightKg: 70.1,
                age: 67,
                activityLevel: 'sedentary',
                climate: 'temperate'
            },
            {
                username: 'admin',
                email: 'admin@example.com',
                password: SAMPLE_PASSWORD,
                role: 'admin',
                weightKg: 75,
                age: 35,
                activityLevel: 'moderate',
                climate: 'temperate'
            }
        ], { individualHooks: true }); // runs the password hashing for each user

        // Create sample conditions
        const conditions = await Condition.bulkCreate([
            {
                name: 'Pregnancy',
                adjustmentType: 'flat',
                adjustmentValue: 300,
                sourceUrl: 'https://www.mayoclinic.org/healthy-lifestyle/nutrition-and-healthy-eating/in-depth/water/art-20044256',
                requiresDoctor: false
            },
            {
                name: 'Breastfeeding',
                adjustmentType: 'flat',
                adjustmentValue: 700,
                sourceUrl: 'https://www.mayoclinic.org/healthy-lifestyle/nutrition-and-healthy-eating/in-depth/water/art-20044256',
                requiresDoctor: false
            },
            {
                name: 'Fever',
                adjustmentType: 'multiplier',
                adjustmentValue: 1.1,
                sourceUrl: 'https://www.mayoclinic.org/healthy-lifestyle/nutrition-and-healthy-eating/in-depth/water/art-20044256',
                requiresDoctor: false
            },
            {
                name: 'Kidney Stones',
                adjustmentType: 'flat',
                adjustmentValue: 500,
                sourceUrl: 'https://www.niddk.nih.gov/health-information/urologic-diseases/kidney-stones',
                requiresDoctor: true
            },
            {
                name: 'Heart Failure',
                adjustmentType: 'multiplier',
                adjustmentValue: 0.75,
                sourceUrl: 'https://www.heart.org/en/health-topics/heart-failure',
                requiresDoctor: true
            },
            {
                name: 'Chronic Kidney Disease',
                adjustmentType: 'multiplier',
                adjustmentValue: 0.8,
                sourceUrl: 'https://www.kidney.org',
                requiresDoctor: true
            }
        ]);

        // Link users to their conditions
        await UserCondition.bulkCreate([
            {
                userId: users[0].id,
                conditionId: conditions[0].id
            },
            {
                userId: users[2].id,
                conditionId: conditions[1].id
            },
            {
                userId: users[2].id,
                conditionId: conditions[2].id
            },
            {
                userId: users[3].id,
                conditionId: conditions[3].id
            },
            {
                userId: users[4].id,
                conditionId: conditions[4].id
            },
            {
                userId: users[4].id,
                conditionId: conditions[5].id
            }
        ]);

        // Create one goal for each user
        await Goal.bulkCreate([
            {
                dailyGoalMl: 2700,
                reminderIntervalMinutes: 60,
                userId: users[0].id
            },
            {
                dailyGoalMl: 3700,
                reminderIntervalMinutes: 45,
                userId: users[1].id
            },
            {
                dailyGoalMl: 3100,
                reminderIntervalMinutes: 60,
                userId: users[2].id
            },
            {
                dailyGoalMl: 3200,
                reminderIntervalMinutes: 90,
                userId: users[3].id
            },
            {
                dailyGoalMl: 1500,
                reminderIntervalMinutes: 120,
                userId: users[4].id
            }
        ]);

        // Create sample intake logs
        await IntakeLog.bulkCreate([
            // Maya's logs
            {
                amountMl: 500,
                loggedAt: '2026-12-12T08:15:00Z',
                userId: users[0].id
            },
            {
                amountMl: 250,
                loggedAt: '2026-12-12T10:30:00Z',
                userId: users[0].id
            },
            {
                amountMl: 750,
                loggedAt: '2026-12-12T13:00:00Z',
                userId: users[0].id
            },
            {
                amountMl: 350,
                loggedAt: '2026-12-12T16:45:00Z',
                userId: users[0].id
            },
            {
                amountMl: 500,
                loggedAt: '2026-12-12T20:10:00Z',
                userId: users[0].id
            },

            // Jordan's logs
            {
                amountMl: 1000,
                loggedAt: '2026-12-12T07:00:00Z',
                userId: users[1].id
            },
            {
                amountMl: 500,
                loggedAt: '2026-12-12T12:20:00Z',
                userId: users[1].id
            },
            {
                amountMl: 750,
                loggedAt: '2026-12-12T17:30:00Z',
                userId: users[1].id
            },
            {
                amountMl: 600,
                loggedAt: '2026-12-12T18:45:00Z',
                userId: users[1].id
            },

            // Sofia's logs
            {
                amountMl: 300,
                loggedAt: '2026-12-12T08:00:00Z',
                userId: users[2].id
            },
            {
                amountMl: 500,
                loggedAt: '2026-12-12T11:15:00Z',
                userId: users[2].id
            },
            {
                amountMl: 250,
                loggedAt: '2026-12-12T15:00:00Z',
                userId: users[2].id
            },
            {
                amountMl: 500,
                loggedAt: '2026-12-12T19:30:00Z',
                userId: users[2].id
            },

            // Ethan's logs
            {
                amountMl: 1000,
                loggedAt: '2026-12-12T06:30:00Z',
                userId: users[3].id
            },
            {
                amountMl: 350,
                loggedAt: '2026-12-12T08:45:00Z',
                userId: users[3].id
            },
            {
                amountMl: 1000,
                loggedAt: '2026-12-12T12:00:00Z',
                userId: users[3].id
            },
            {
                amountMl: 750,
                loggedAt: '2026-12-12T16:00:00Z',
                userId: users[3].id
            },

            // Aisha's logs
            {
                amountMl: 400,
                loggedAt: '2026-12-12T09:00:00Z',
                userId: users[4].id
            },
            {
                amountMl: 250,
                loggedAt: '2026-12-12T12:30:00Z',
                userId: users[4].id
            },
            {
                amountMl: 300,
                loggedAt: '2026-12-12T17:00:00Z',
                userId: users[4].id
            }
        ]);

        console.log('Database seeded successfully!');
        console.log('Sample users created:');
        users.forEach(user => console.log(`- ${user.username} (${user.email})`));
        console.log('Total conditions created:', await Condition.count());
        console.log('Total user conditions created:', await UserCondition.count());
        console.log('Total goals created:', await Goal.count());
        console.log('Total intake logs created:', await IntakeLog.count());

    } catch (error) {
        console.error('Error seeding database:', error);
    } finally {
        await db.close();
    }
}

seedDatabase();

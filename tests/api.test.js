const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../server'); // Import your Express app
const { db, User, Condition, UserCondition, IntakeLog, Goal } = require('../database/setup');

// Login token for an admin, so these tests can reach every endpoint.
// It is signed directly so no extra user is added to the test database.
const adminToken = jwt.sign({ userId: 999, role: 'admin' }, process.env.JWT_SECRET);

// Jest sets NODE_ENV to 'test', so these tests use hydration_test.db instead of the development database
beforeAll(async () => {
    await db.sync({ force: true });

    const user = await User.create({
        username: 'test_user',
        email: 'test.user@example.com',
        password: 'password123',
        weightKg: 70,
        age: 30,
        activityLevel: 'moderate',
        climate: 'temperate'
    });

    const condition = await Condition.create({
        name: 'Pregnancy',
        adjustmentType: 'flat',
        adjustmentValue: 300,
        sourceUrl: 'https://www.mayoclinic.org/healthy-lifestyle/nutrition-and-healthy-eating/in-depth/water/art-20044256'
    });

    await UserCondition.create({ userId: user.id, conditionId: condition.id });
    await Goal.create({ dailyGoalMl: 2500, reminderIntervalMinutes: 60, userId: user.id });
    await IntakeLog.create({ amountMl: 500, userId: user.id });
});

afterAll(async () => {
    await db.close();
});

describe('General API', () => {
    test('should return the welcome message', async () => {
        const response = await request(app).get('/').set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.message).toBe('Welcome to the Hydration Helper API');
    });

    test('should return 404 for an endpoint that does not exist', async () => {
        const response = await request(app).get('/api/not-real').set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(404);
        expect(response.body.error).toBe('Endpoint not found');
    });

    test('should return 400 for an invalid ID', async () => {
        const response = await request(app).get('/api/users/abc').set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(400);
        expect(response.body.error).toBe('Invalid ID');
    });

    test('should return 400 for invalid JSON', async () => {
        const response = await request(app)
            .post('/api/users')
            .set('Content-Type', 'application/json')
            .send('{"username": "broken",');

        expect(response.status).toBe(400);
        expect(response.body.error).toBe('Invalid JSON');
    });

    test('should return 400 when the request body is missing', async () => {
        const response = await request(app).post('/api/users').set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(400);
        expect(response.body.error).toBe('Request body is required');
    });
});

describe('Users API', () => {
    test('should return all users', async () => {
        const response = await request(app).get('/api/users').set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.users).toHaveLength(1);
        expect(response.body.total).toBe(1);
    });

    test('should return a user with their goal, logs, and conditions', async () => {
        const response = await request(app).get('/api/users/1').set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.username).toBe('test_user');
        expect(response.body.Goal.dailyGoalMl).toBe(2500);
        expect(response.body.IntakeLogs).toHaveLength(1);
        expect(response.body.Conditions).toHaveLength(1);
    });

    test('should return 404 for a user that does not exist', async () => {
        const response = await request(app).get('/api/users/999').set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(404);
        expect(response.body.error).toBe('User not found');
    });

    test('should create a new user', async () => {
        const newUser = {
            username: 'new_user',
            email: 'new.user@example.com',
            password: 'password123',
            weightKg: 80,
            age: 25,
            activityLevel: 'active',
            climate: 'hot'
        };

        const response = await request(app).post('/api/users').set('Authorization', `Bearer ${adminToken}`).send(newUser);

        expect(response.status).toBe(201);
        expect(response.body.user.username).toBe('new_user');
        expect(response.body.user.id).toBeDefined();
    });

    test('should return 400 when required fields are missing', async () => {
        const response = await request(app).post('/api/users').set('Authorization', `Bearer ${adminToken}`).send({ username: 'missing_fields' });

        expect(response.status).toBe(400);
        expect(response.body.error).toBe('username, email, weightKg, and age are required');
    });

    test('should return 400 for invalid values', async () => {
        const response = await request(app).post('/api/users').set('Authorization', `Bearer ${adminToken}`).send({
            username: 'bad_values',
            email: 'not-an-email',
            weightKg: 70,
            age: 200
        });

        expect(response.status).toBe(400);
        expect(response.body.messages).toContain('email must be a valid email address');
        expect(response.body.messages).toContain('age cannot be more than 120');
    });

    test('should return 409 for a duplicate email', async () => {
        const response = await request(app).post('/api/users').set('Authorization', `Bearer ${adminToken}`).send({
            username: 'another_user',
            email: 'test.user@example.com',
            password: 'password123',
            weightKg: 70,
            age: 30
        });

        expect(response.status).toBe(409);
        expect(response.body.message).toBe('email must be unique');
    });

    test('should update a user', async () => {
        const response = await request(app).put('/api/users/1').set('Authorization', `Bearer ${adminToken}`).send({ weightKg: 72.5 });

        expect(response.status).toBe(200);
        expect(response.body.user.weightKg).toBe(72.5);
        expect(response.body.user.username).toBe('test_user');
    });
});

describe('Conditions API', () => {
    test('should return all conditions', async () => {
        const response = await request(app).get('/api/conditions').set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.conditions).toHaveLength(1);
    });

    test('should create a new condition', async () => {
        const response = await request(app).post('/api/conditions').set('Authorization', `Bearer ${adminToken}`).send({
            name: 'Fever',
            adjustmentType: 'multiplier',
            adjustmentValue: 1.1,
            sourceUrl: 'https://www.mayoclinic.org/healthy-lifestyle/nutrition-and-healthy-eating/in-depth/water/art-20044256'
        });

        expect(response.status).toBe(201);
        expect(response.body.condition.name).toBe('Fever');
        expect(response.body.condition.requiresDoctor).toBe(false);
    });

    test('should return 400 for an invalid adjustment type', async () => {
        const response = await request(app).post('/api/conditions').set('Authorization', `Bearer ${adminToken}`).send({
            name: 'Bad Condition',
            adjustmentType: 'add',
            adjustmentValue: 100,
            sourceUrl: 'https://example.com'
        });

        expect(response.status).toBe(400);
        expect(response.body.messages).toContain('adjustmentType must be multiplier or flat');
    });

    test('should return 404 when updating a condition that does not exist', async () => {
        const response = await request(app).put('/api/conditions/999').set('Authorization', `Bearer ${adminToken}`).send({ adjustmentValue: 200 });

        expect(response.status).toBe(404);
        expect(response.body.error).toBe('Condition not found');
    });
});

describe('User Conditions API', () => {
    test('should return all user conditions', async () => {
        const response = await request(app).get('/api/user-conditions').set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.userConditions).toHaveLength(1);
    });

    test('should link a user to a condition', async () => {
        const response = await request(app).post('/api/user-conditions').set('Authorization', `Bearer ${adminToken}`).send({ userId: 1, conditionId: 2 });

        expect(response.status).toBe(201);
        expect(response.body.userCondition.userId).toBe(1);
        expect(response.body.userCondition.conditionId).toBe(2);
    });

    test('should return 400 when the user already has the condition', async () => {
        const response = await request(app).post('/api/user-conditions').set('Authorization', `Bearer ${adminToken}`).send({ userId: 1, conditionId: 1 });

        expect(response.status).toBe(400);
        expect(response.body.error).toBe('This user already has this condition');
    });

    test('should return 400 when the condition does not exist', async () => {
        const response = await request(app).post('/api/user-conditions').set('Authorization', `Bearer ${adminToken}`).send({ userId: 1, conditionId: 999 });

        expect(response.status).toBe(400);
        expect(response.body.error).toBe('No condition found with conditionId 999');
    });

    test('should delete a user condition', async () => {
        const response = await request(app).delete('/api/user-conditions/2').set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.message).toBe('User condition deleted successfully');
    });
});

describe('Intake Logs API', () => {
    test('should return a single intake log', async () => {
        const response = await request(app).get('/api/intake-logs/1').set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.amountMl).toBe(500);
    });

    test('should create a new intake log', async () => {
        const response = await request(app).post('/api/intake-logs').set('Authorization', `Bearer ${adminToken}`).send({ amountMl: 350, userId: 1 });

        expect(response.status).toBe(201);
        expect(response.body.intakeLog.amountMl).toBe(350);
        expect(response.body.intakeLog.loggedAt).toBeDefined();
    });

    test('should return 400 when amountMl is too large', async () => {
        const response = await request(app).post('/api/intake-logs').set('Authorization', `Bearer ${adminToken}`).send({ amountMl: 99999, userId: 1 });

        expect(response.status).toBe(400);
        expect(response.body.messages).toContain('amountMl cannot be more than 5000');
    });

    test('should return 400 when the user does not exist', async () => {
        const response = await request(app).post('/api/intake-logs').set('Authorization', `Bearer ${adminToken}`).send({ amountMl: 300, userId: 999 });

        expect(response.status).toBe(400);
        expect(response.body.error).toBe('No user found with userId 999');
    });

    test('should delete an intake log', async () => {
        const response = await request(app).delete('/api/intake-logs/1').set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.message).toBe('Intake log deleted successfully');
    });

    test('should return 404 when deleting an intake log that does not exist', async () => {
        const response = await request(app).delete('/api/intake-logs/1').set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(404);
        expect(response.body.error).toBe('Intake log not found');
    });
});

describe('Goals API', () => {
    test('should return all goals', async () => {
        const response = await request(app).get('/api/goals').set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.goals).toHaveLength(1);
    });

    test('should create a goal for a user without one', async () => {
        const response = await request(app).post('/api/goals').set('Authorization', `Bearer ${adminToken}`).send({ dailyGoalMl: 3000, userId: 2 });

        expect(response.status).toBe(201);
        expect(response.body.goal.dailyGoalMl).toBe(3000);
        expect(response.body.goal.reminderIntervalMinutes).toBe(60);
    });

    test('should return 400 when the user already has a goal', async () => {
        const response = await request(app).post('/api/goals').set('Authorization', `Bearer ${adminToken}`).send({ dailyGoalMl: 2000, userId: 1 });

        expect(response.status).toBe(400);
        expect(response.body.error).toBe('This user already has a goal');
    });

    test('should update a goal', async () => {
        const response = await request(app).put('/api/goals/1').set('Authorization', `Bearer ${adminToken}`).send({ reminderIntervalMinutes: 30 });

        expect(response.status).toBe(200);
        expect(response.body.goal.reminderIntervalMinutes).toBe(30);
    });

    test('should return 400 when the daily goal is too low', async () => {
        const response = await request(app).put('/api/goals/1').set('Authorization', `Bearer ${adminToken}`).send({ dailyGoalMl: 20 });

        expect(response.status).toBe(400);
        expect(response.body.messages).toContain('dailyGoalMl must be at least 500');
    });
});

describe('Deleting a user', () => {
    test('should delete the user and their goal', async () => {
        const response = await request(app).delete('/api/users/2').set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.message).toBe('User deleted successfully');

        const goalResponse = await request(app).get('/api/goals/2').set('Authorization', `Bearer ${adminToken}`);
        expect(goalResponse.status).toBe(404);
    });

    test('should return 404 when deleting a user that does not exist', async () => {
        const response = await request(app).delete('/api/users/2').set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(404);
        expect(response.body.error).toBe('User not found');
    });
});

const express = require('express');
const { Goal, User } = require('../database/setup');

const validateId = require('../middleware/validateId');
const requireBody = require('../middleware/requireBody');

const router = express.Router();

// GET /api/goals - Get all goals
router.get('/', async (req, res, next) => {
    try {
        const goals = await Goal.findAll({
            order: [['id', 'ASC']]
        });

        res.json({
            message: 'Goals retrieved successfully',
            goals: goals,
            total: goals.length
        });

    } catch (error) {
        next(error);
    }
});

// GET /api/goals/:id - Get single goal
router.get('/:id', validateId, async (req, res, next) => {
    try {
        const goal = await Goal.findByPk(req.params.id);

        if (!goal) {
            return res.status(404).json({ error: 'Goal not found' });
        }

        res.json(goal);

    } catch (error) {
        next(error);
    }
});

// POST /api/goals - Create new goal
router.post('/', requireBody, async (req, res, next) => {
    try {
        const { dailyGoalMl, reminderIntervalMinutes, userId } = req.body;

        // Validate input
        if (dailyGoalMl === undefined || userId === undefined) {
            return res.status(400).json({
                error: 'dailyGoalMl and userId are required'
            });
        }

        // Make sure the user exists
        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(400).json({ error: `No user found with userId ${userId}` });
        }

        // Make sure it does not already exist
        const existing = await Goal.findOne({ where: { userId } });
        if (existing) {
            return res.status(400).json({ error: 'This user already has a goal' });
        }

        // Create goal
        const newGoal = await Goal.create({
            dailyGoalMl,
            reminderIntervalMinutes,
            userId
        });

        res.status(201).json({
            message: 'Goal created successfully',
            goal: newGoal
        });

    } catch (error) {
        next(error);
    }
});

// PUT /api/goals/:id - Update goal
router.put('/:id', validateId, requireBody, async (req, res, next) => {
    try {
        const { dailyGoalMl, reminderIntervalMinutes } = req.body;

        // Find goal
        const goal = await Goal.findByPk(req.params.id);

        if (!goal) {
            return res.status(404).json({ error: 'Goal not found' });
        }

        // Update goal
        await goal.update({
            dailyGoalMl: dailyGoalMl !== undefined ? dailyGoalMl : goal.dailyGoalMl,
            reminderIntervalMinutes: reminderIntervalMinutes !== undefined ? reminderIntervalMinutes : goal.reminderIntervalMinutes
        });

        res.json({
            message: 'Goal updated successfully',
            goal: goal
        });

    } catch (error) {
        next(error);
    }
});

// DELETE /api/goals/:id - Delete goal
router.delete('/:id', validateId, async (req, res, next) => {
    try {
        // Find goal
        const goal = await Goal.findByPk(req.params.id);

        if (!goal) {
            return res.status(404).json({ error: 'Goal not found' });
        }

        // Delete goal
        await goal.destroy();

        res.json({
            message: 'Goal deleted successfully'
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;

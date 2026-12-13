const express = require('express');
const { Goal, User } = require('../database/setup');

const validateId = require('../middleware/validateId');

const router = express.Router();

// GET /api/goals - Get all goals
router.get('/', async (req, res) => {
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
        console.error('Error fetching goals:', error);
        res.status(500).json({ error: 'Failed to fetch goals' });
    }
});

// GET /api/goals/:id - Get single goal
router.get('/:id', validateId, async (req, res) => {
    try {
        const goal = await Goal.findByPk(req.params.id);

        if (!goal) {
            return res.status(404).json({ error: 'Goal not found' });
        }

        res.json(goal);

    } catch (error) {
        console.error('Error fetching goal:', error);
        res.status(500).json({ error: 'Failed to fetch goal' });
    }
});

// POST /api/goals - Create new goal
router.post('/', async (req, res) => {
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
        console.error('Error creating goal:', error);
        res.status(500).json({ error: 'Failed to create goal' });
    }
});

// PUT /api/goals/:id - Update goal
router.put('/:id', validateId, async (req, res) => {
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
        console.error('Error updating goal:', error);
        res.status(500).json({ error: 'Failed to update goal' });
    }
});

// DELETE /api/goals/:id - Delete goal
router.delete('/:id', validateId, async (req, res) => {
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
        console.error('Error deleting goal:', error);
        res.status(500).json({ error: 'Failed to delete goal' });
    }
});

module.exports = router;

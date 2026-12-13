const express = require('express');
const { IntakeLog, User } = require('../database/setup');

const validateId = require('../middleware/validateId');

const router = express.Router();

// GET /api/intake-logs - Get all intake logs
router.get('/', async (req, res) => {
    try {
        const intakeLogs = await IntakeLog.findAll({
            order: [['id', 'ASC']]
        });

        res.json({
            message: 'Intake logs retrieved successfully',
            intakeLogs: intakeLogs,
            total: intakeLogs.length
        });

    } catch (error) {
        console.error('Error fetching intake logs:', error);
        res.status(500).json({ error: 'Failed to fetch intake logs' });
    }
});

// GET /api/intake-logs/:id - Get single intake log
router.get('/:id', validateId, async (req, res) => {
    try {
        const intakeLog = await IntakeLog.findByPk(req.params.id);

        if (!intakeLog) {
            return res.status(404).json({ error: 'Intake log not found' });
        }

        res.json(intakeLog);

    } catch (error) {
        console.error('Error fetching intake log:', error);
        res.status(500).json({ error: 'Failed to fetch intake log' });
    }
});

// POST /api/intake-logs - Create new intake log
router.post('/', async (req, res) => {
    try {
        const { amountMl, loggedAt, userId } = req.body;

        // Validate input
        if (amountMl === undefined || userId === undefined) {
            return res.status(400).json({
                error: 'amountMl and userId are required'
            });
        }

        // Make sure the user exists
        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(400).json({ error: `No user found with userId ${userId}` });
        }

        // Create intake log
        const newIntakeLog = await IntakeLog.create({
            amountMl,
            loggedAt,
            userId
        });

        res.status(201).json({
            message: 'Intake log created successfully',
            intakeLog: newIntakeLog
        });

    } catch (error) {
        console.error('Error creating intake log:', error);
        res.status(500).json({ error: 'Failed to create intake log' });
    }
});

// PUT /api/intake-logs/:id - Update intake log
router.put('/:id', validateId, async (req, res) => {
    try {
        const { amountMl, loggedAt } = req.body;

        // Find intake log
        const intakeLog = await IntakeLog.findByPk(req.params.id);

        if (!intakeLog) {
            return res.status(404).json({ error: 'Intake log not found' });
        }

        // Update intake log
        await intakeLog.update({
            amountMl: amountMl !== undefined ? amountMl : intakeLog.amountMl,
            loggedAt: loggedAt !== undefined ? loggedAt : intakeLog.loggedAt
        });

        res.json({
            message: 'Intake log updated successfully',
            intakeLog: intakeLog
        });

    } catch (error) {
        console.error('Error updating intake log:', error);
        res.status(500).json({ error: 'Failed to update intake log' });
    }
});

// DELETE /api/intake-logs/:id - Delete intake log
router.delete('/:id', validateId, async (req, res) => {
    try {
        // Find intake log
        const intakeLog = await IntakeLog.findByPk(req.params.id);

        if (!intakeLog) {
            return res.status(404).json({ error: 'Intake log not found' });
        }

        // Delete intake log
        await intakeLog.destroy();

        res.json({
            message: 'Intake log deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting intake log:', error);
        res.status(500).json({ error: 'Failed to delete intake log' });
    }
});

module.exports = router;

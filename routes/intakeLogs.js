const express = require('express');
const { Op } = require('sequelize');
const { IntakeLog, User } = require('../database/setup');

const validateId = require('../middleware/validateId');
const requireBody = require('../middleware/requireBody');
const { isOwnerOrAdmin } = require('../middleware/auth');
const { getPagination, pageInfo, isValidDate, dayRange } = require('./helpers');

const router = express.Router();

// GET /api/intake-logs - Get all intake logs
// Optional: ?date=YYYY-MM-DD, ?userId= (admins), ?page=, ?limit=
router.get('/', async (req, res, next) => {
    try {
        // Admins see everything (or one user with ?userId=), users only see their own
        const where = req.user.role === 'admin' ? {} : { userId: req.user.id };
        if (req.user.role === 'admin' && req.query.userId !== undefined) {
            where.userId = req.query.userId;
        }

        // Only logs from one day
        if (req.query.date !== undefined) {
            if (!isValidDate(req.query.date)) {
                return res.status(400).json({ error: 'date must be written as YYYY-MM-DD' });
            }
            const { start, end } = dayRange(req.query.date);
            where.loggedAt = { [Op.gte]: start, [Op.lt]: end };
        }

        const pagination = getPagination(req.query);
        if (pagination.error) {
            return res.status(400).json({ error: pagination.error });
        }

        const { rows: intakeLogs, count } = await IntakeLog.findAndCountAll({
            where: where,
            order: [['id', 'ASC']],
            ...pagination.options
        });

        res.json({
            message: 'Intake logs retrieved successfully',
            intakeLogs: intakeLogs,
            total: count,
            ...pageInfo(pagination)
        });

    } catch (error) {
        next(error);
    }
});

// GET /api/intake-logs/:id - Get single intake log
router.get('/:id', validateId, async (req, res, next) => {
    try {
        const intakeLog = await IntakeLog.findByPk(req.params.id);

        if (!intakeLog) {
            return res.status(404).json({ error: 'Intake log not found' });
        }

        // Users can only access their own data (admins can access everything)
        if (!isOwnerOrAdmin(req, intakeLog.userId)) {
            return res.status(403).json({ error: 'You can only access your own data' });
        }

        res.json(intakeLog);

    } catch (error) {
        next(error);
    }
});

// POST /api/intake-logs - Create new intake log
router.post('/', requireBody, async (req, res, next) => {
    try {
        const { amountMl, loggedAt, userId } = req.body;

        // Validate input
        if (amountMl === undefined || userId === undefined) {
            return res.status(400).json({
                error: 'amountMl and userId are required'
            });
        }

        // Users can only add records for themselves (admins can add for anyone)
        if (!isOwnerOrAdmin(req, userId)) {
            return res.status(403).json({ error: 'You can only access your own data' });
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
        next(error);
    }
});

// PUT /api/intake-logs/:id - Update intake log
router.put('/:id', validateId, requireBody, async (req, res, next) => {
    try {
        const { amountMl, loggedAt } = req.body;

        // Find intake log
        const intakeLog = await IntakeLog.findByPk(req.params.id);

        if (!intakeLog) {
            return res.status(404).json({ error: 'Intake log not found' });
        }

        // Users can only access their own data (admins can access everything)
        if (!isOwnerOrAdmin(req, intakeLog.userId)) {
            return res.status(403).json({ error: 'You can only access your own data' });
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
        next(error);
    }
});

// DELETE /api/intake-logs/:id - Delete intake log
router.delete('/:id', validateId, async (req, res, next) => {
    try {
        // Find intake log
        const intakeLog = await IntakeLog.findByPk(req.params.id);

        if (!intakeLog) {
            return res.status(404).json({ error: 'Intake log not found' });
        }

        // Users can only access their own data (admins can access everything)
        if (!isOwnerOrAdmin(req, intakeLog.userId)) {
            return res.status(403).json({ error: 'You can only access your own data' });
        }

        // Delete intake log
        await intakeLog.destroy();

        res.json({
            message: 'Intake log deleted successfully'
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;

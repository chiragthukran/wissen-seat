const Holiday = require('../models/Holiday');
const { body, validationResult } = require('express-validator');
const { startOfDay } = require('date-fns');

exports.validateHoliday = [
    body('date').notEmpty().withMessage('Date is required'),
    body('name').notEmpty().withMessage('Holiday name is required'),
];

exports.getHolidays = async (req, res, next) => {
    try {
        const holidays = await Holiday.find({}).sort({ date: 1 });
        res.json(holidays);
    } catch (error) {
        next(error);
    }
};

exports.addHoliday = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
        }

        const { date, name, type } = req.body;
        const normalizedDate = startOfDay(new Date(date));

        const existing = await Holiday.findOne({ date: normalizedDate });
        if (existing) {
            return res.status(409).json({ message: 'Holiday already exists for this date.' });
        }

        const holiday = await Holiday.create({ date: normalizedDate, name, type: type || 'national' });
        res.status(201).json(holiday);
    } catch (error) {
        next(error);
    }
};

exports.deleteHoliday = async (req, res, next) => {
    try {
        const holiday = await Holiday.findByIdAndDelete(req.params.id);
        if (!holiday) return res.status(404).json({ message: 'Holiday not found.' });
        res.json({ message: 'Holiday deleted successfully.' });
    } catch (error) {
        next(error);
    }
};

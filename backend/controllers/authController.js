const jwt = require('jsonwebtoken');
const { validationResult, body } = require('express-validator');
const User = require('../models/User');

const generateTokens = (userId) => {
    const accessToken = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE || '1d'
    });
    const refreshToken = jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
        expiresIn: process.env.JWT_REFRESH_EXPIRE || '7d'
    });
    return { accessToken, refreshToken };
};

exports.validateRegister = [
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('employeeId').notEmpty().withMessage('Employee ID is required'),
    body('squad').isInt({ min: 1, max: 10 }).withMessage('Squad must be 1-10'),
    body('assignedSeatNumber').isInt({ min: 1, max: 50 }).withMessage('Seat must be 1-50'),
];

exports.register = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
        }

        const { name, email, password, employeeId, squad, assignedSeatNumber, role } = req.body;

        const existingUser = await User.findOne({ $or: [{ email }, { employeeId }] });
        if (existingUser) {
            return res.status(409).json({ message: 'User with this email or employee ID already exists.' });
        }

        const batch = squad <= 5 ? 1 : 2;

        const user = await User.create({
            name, email, password, employeeId, squad, batch, assignedSeatNumber,
            role: role || 'employee'
        });

        const tokens = generateTokens(user._id);
        res.status(201).json({ user, ...tokens });
    } catch (error) {
        next(error);
    }
};

exports.validateLogin = [
    body('email').isEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password is required'),
];

exports.login = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
        }

        const { email, password } = req.body;
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        if (!user.isActive) {
            return res.status(403).json({ message: 'Account is deactivated.' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        const tokens = generateTokens(user._id);
        res.json({ user, ...tokens });
    } catch (error) {
        next(error);
    }
};

exports.refresh = async (req, res, next) => {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) {
            return res.status(400).json({ message: 'Refresh token required.' });
        }

        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        const user = await User.findById(decoded.id);

        if (!user || !user.isActive) {
            return res.status(401).json({ message: 'Invalid refresh token.' });
        }

        const tokens = generateTokens(user._id);
        res.json(tokens);
    } catch (error) {
        return res.status(401).json({ message: 'Invalid or expired refresh token.' });
    }
};

exports.logout = async (req, res) => {
    res.json({ message: 'Logged out successfully.' });
};

exports.getMe = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: 'User not found.' });
        res.json(user);
    } catch (error) {
        next(error);
    }
};

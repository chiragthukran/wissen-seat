const { startOfDay, endOfDay, startOfWeek, endOfWeek, subDays, format, eachDayOfInterval } = require('date-fns');
const User = require('../models/User');
const Booking = require('../models/Booking');
const FloaterPool = require('../models/FloaterPool');
const { getWeekType, isBatchWorkingDay, getBatchForDay } = require('../utils/scheduleHelper');

exports.getDashboard = async (req, res, next) => {
    try {
        const today = startOfDay(new Date());
        const todayEnd = endOfDay(new Date());
        const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
        const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });

        // Today's bookings
        const todayBookings = await Booking.countDocuments({ date: today, status: 'active' });
        const todayFloaterPool = await FloaterPool.findOne({ date: today });

        // Week stats
        const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });
        const weekStats = [];
        for (const day of weekDays) {
            const dayStart = startOfDay(day);
            const count = await Booking.countDocuments({ date: dayStart, status: 'active' });
            const floaterCount = await Booking.countDocuments({ date: dayStart, status: 'active', type: 'floater' });
            weekStats.push({
                date: day,
                dayName: format(day, 'EEE'),
                totalBooked: count,
                assignedBooked: count - floaterCount,
                floaterBooked: floaterCount,
                weekType: getWeekType(day),
                scheduledBatch: getBatchForDay(day)
            });
        }

        // Batch breakdown
        const batch1Bookings = await Booking.countDocuments({
            date: { $gte: weekStart, $lte: weekEnd },
            status: 'active'
        });

        const batch1Users = await User.find({ batch: 1 }).select('_id');
        const batch1Ids = batch1Users.map(u => u._id);
        const batch1Count = await Booking.countDocuments({
            date: { $gte: weekStart, $lte: weekEnd },
            status: 'active',
            userId: { $in: batch1Ids }
        });

        // Monthly trend (last 30 days)
        const thirtyDaysAgo = subDays(today, 30);
        const monthDays = eachDayOfInterval({ start: thirtyDaysAgo, end: today });
        const monthlyTrend = [];
        for (const day of monthDays) {
            const dayStart = startOfDay(day);
            const count = await Booking.countDocuments({ date: dayStart, status: 'active' });
            monthlyTrend.push({
                date: day,
                occupancy: count,
                percentage: Math.round((count / 60) * 100)
            });
        }

        res.json({
            todayOccupancy: todayBookings,
            totalSeats: 60,
            floaterPool: todayFloaterPool || { totalFloaters: 10, bookedFloaters: 0, availableFloaters: 10 },
            weekStats,
            batchBreakdown: {
                batch1: batch1Count,
                batch2: batch1Bookings - batch1Count
            },
            monthlyTrend,
            weekType: getWeekType(new Date())
        });
    } catch (error) {
        next(error);
    }
};

exports.getAllBookings = async (req, res, next) => {
    try {
        const { date, status, type, page = 1, limit = 50 } = req.query;
        const filter = {};
        if (date) filter.date = startOfDay(new Date(date));
        if (status) filter.status = status;
        if (type) filter.type = type;

        const bookings = await Booking.find(filter)
            .sort({ date: -1, seatNumber: 1 })
            .limit(parseInt(limit))
            .skip((parseInt(page) - 1) * parseInt(limit))
            .populate('userId', 'name email employeeId squad batch');

        const total = await Booking.countDocuments(filter);

        res.json({ bookings, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) });
    } catch (error) {
        next(error);
    }
};

exports.getAllUsers = async (req, res, next) => {
    try {
        const { squad, batch, search } = req.query;
        const filter = {};
        if (squad) filter.squad = parseInt(squad);
        if (batch) filter.batch = parseInt(batch);
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { employeeId: { $regex: search, $options: 'i' } }
            ];
        }

        const users = await User.find(filter).sort({ employeeId: 1 });
        res.json(users);
    } catch (error) {
        next(error);
    }
};

exports.updateUser = async (req, res, next) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        delete updates.password;
        delete updates._id;

        if (updates.squad) {
            updates.batch = updates.squad <= 5 ? 1 : 2;
        }

        const user = await User.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
        if (!user) return res.status(404).json({ message: 'User not found.' });
        res.json(user);
    } catch (error) {
        next(error);
    }
};

exports.getSeatMap = async (req, res, next) => {
    try {
        const { date } = req.params;
        const targetDate = startOfDay(new Date(date));

        const bookings = await Booking.find({ date: targetDate, status: 'active' })
            .populate('userId', 'name email employeeId squad batch');

        const floaterPool = await FloaterPool.findOne({ date: targetDate });
        const scheduledBatch = getBatchForDay(targetDate);

        const seats = [];
        for (let i = 1; i <= 60; i++) {
            const booking = bookings.find(b => b.seatNumber === i);
            seats.push({
                seatNumber: i,
                isFloaterZone: i > 50,
                status: booking ? 'occupied' : 'available',
                booking: booking || null,
                occupant: booking ? booking.userId : null
            });
        }

        res.json({
            date: targetDate,
            seats,
            floaterPool: floaterPool || { totalFloaters: 10, bookedFloaters: 0, availableFloaters: 10 },
            scheduledBatch,
            weekType: getWeekType(targetDate),
            totalOccupied: bookings.length,
            totalAvailable: 60 - bookings.length
        });
    } catch (error) {
        next(error);
    }
};

exports.exportReport = async (req, res, next) => {
    try {
        const { startDate, endDate } = req.query;
        const start = startOfDay(new Date(startDate || new Date()));
        const end = endOfDay(new Date(endDate || new Date()));

        const bookings = await Booking.find({
            date: { $gte: start, $lte: end }
        }).populate('userId', 'name email employeeId squad batch').sort({ date: 1, seatNumber: 1 });

        const csvHeader = 'Date,Employee Name,Employee ID,Squad,Batch,Seat Number,Type,Status,Booked At,Released At\n';
        const csvRows = bookings.map(b => {
            return [
                format(new Date(b.date), 'yyyy-MM-dd'),
                b.userId?.name || 'N/A',
                b.userId?.employeeId || 'N/A',
                b.userId?.squad || 'N/A',
                b.userId?.batch || 'N/A',
                b.seatNumber,
                b.type,
                b.status,
                format(new Date(b.bookedAt), 'yyyy-MM-dd HH:mm'),
                b.releasedAt ? format(new Date(b.releasedAt), 'yyyy-MM-dd HH:mm') : ''
            ].join(',');
        }).join('\n');

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=wissenseat-report-${format(start, 'yyyyMMdd')}.csv`);
        res.send(csvHeader + csvRows);
    } catch (error) {
        next(error);
    }
};

const { startOfWeek, endOfWeek, addWeeks, eachDayOfInterval, format, getDay } = require('date-fns');
const { getWeekType, isBatchWorkingDay, getBatchForDay } = require('../utils/scheduleHelper');
const Holiday = require('../models/Holiday');
const Booking = require('../models/Booking');

exports.getMyWeek = async (req, res, next) => {
    try {
        const user = req.user;
        const now = new Date();
        const currentWeekStart = startOfWeek(now, { weekStartsOn: 1 });
        const nextWeekEnd = endOfWeek(addWeeks(currentWeekStart, 1), { weekStartsOn: 1 });

        const days = eachDayOfInterval({ start: currentWeekStart, end: nextWeekEnd });
        const holidays = await Holiday.find({
            date: { $gte: currentWeekStart, $lte: nextWeekEnd }
        });
        const bookings = await Booking.find({
            userId: user._id,
            date: { $gte: currentWeekStart, $lte: nextWeekEnd },
            status: 'active'
        });

        const schedule = days.map(day => {
            const dayOfWeek = getDay(day);
            const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
            const holiday = holidays.find(h => format(new Date(h.date), 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd'));
            const booking = bookings.find(b => format(new Date(b.date), 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd'));
            const isWorkingDay = isBatchWorkingDay(user.batch, day);
            const weekType = getWeekType(day);

            return {
                date: day,
                dayName: format(day, 'EEEE'),
                isWeekend,
                isHoliday: !!holiday,
                holidayName: holiday?.name || null,
                isWorkingDay,
                weekType,
                batch: getBatchForDay(day),
                booking: booking || null,
                status: isWeekend ? 'weekend' : holiday ? 'holiday' : isWorkingDay ? (booking ? 'booked' : 'not-booked') : 'off-day'
            };
        });

        res.json({ schedule, currentWeekType: getWeekType(now), batch: user.batch, squad: user.squad });
    } catch (error) {
        next(error);
    }
};

exports.getBatchSchedule = async (req, res, next) => {
    try {
        const { batch } = req.params;
        const batchNum = parseInt(batch);
        if (![1, 2].includes(batchNum)) {
            return res.status(400).json({ message: 'Batch must be 1 or 2.' });
        }

        const now = new Date();
        const startDate = startOfWeek(now, { weekStartsOn: 1 });
        const endDate = endOfWeek(addWeeks(startDate, 3), { weekStartsOn: 1 });

        const days = eachDayOfInterval({ start: startDate, end: endDate });
        const holidays = await Holiday.find({ date: { $gte: startDate, $lte: endDate } });

        const schedule = days.map(day => {
            const dayOfWeek = getDay(day);
            const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
            const holiday = holidays.find(h => format(new Date(h.date), 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd'));
            const isWorkingDay = isBatchWorkingDay(batchNum, day);
            const weekType = getWeekType(day);

            return {
                date: day,
                dayName: format(day, 'EEEE'),
                isWeekend,
                isHoliday: !!holiday,
                holidayName: holiday?.name || null,
                isWorkingDay,
                weekType
            };
        });

        res.json({ batch: batchNum, schedule });
    } catch (error) {
        next(error);
    }
};

exports.getWeekTypeInfo = async (req, res, next) => {
    try {
        const now = new Date();
        const weekStart = startOfWeek(now, { weekStartsOn: 1 });
        const weekEnd = endOfWeek(now, { weekStartsOn: 1 });
        const weekType = getWeekType(now);

        res.json({ weekType, weekStart, weekEnd });
    } catch (error) {
        next(error);
    }
};

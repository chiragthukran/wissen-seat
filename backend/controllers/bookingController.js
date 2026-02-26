const { startOfDay, addDays, isSameDay } = require('date-fns');
const Booking = require('../models/Booking');
const FloaterPool = require('../models/FloaterPool');
const Holiday = require('../models/Holiday');
const { isBatchWorkingDay, canBookForDate } = require('../utils/scheduleHelper');

exports.bookSeat = async (req, res, next) => {
    try {
        const user = req.user;
        const { date } = req.body;
        if (!date) return res.status(400).json({ message: 'Date is required.' });

        const targetDate = startOfDay(new Date(date));
        const now = new Date();

        // Fetch holidays
        const holidays = await Holiday.find({});

        // Get or create floater pool for the date
        let floaterPool = await FloaterPool.findOne({ date: targetDate });
        if (!floaterPool) {
            floaterPool = await FloaterPool.create({ date: targetDate, totalFloaters: 10, bookedFloaters: 0, availableFloaters: 10 });
        }

        // Check booking eligibility
        const eligibility = canBookForDate(user, targetDate, now, holidays, floaterPool);
        if (!eligibility.canBook) {
            return res.status(400).json({ message: eligibility.reason, opensAt: eligibility.opensAt });
        }

        // Check if already booked
        const existingBooking = await Booking.findOne({ userId: user._id, date: targetDate, status: 'active' });
        if (existingBooking) {
            return res.status(409).json({ message: 'You already have a booking for this date.' });
        }

        let seatNumber;
        if (eligibility.type === 'assigned') {
            seatNumber = user.assignedSeatNumber;
        } else {
            // Assign a floater seat number (51-60)
            const existingFloaterBookings = await Booking.find({ date: targetDate, type: 'floater', status: 'active' });
            const usedFloaterSeats = existingFloaterBookings.map(b => b.seatNumber);
            seatNumber = null;
            for (let s = 51; s <= 60; s++) {
                if (!usedFloaterSeats.includes(s)) {
                    seatNumber = s;
                    break;
                }
            }
            // If all 51-60 taken, try assigned seats freed
            if (!seatNumber) {
                for (let s = 1; s <= 50; s++) {
                    const taken = await Booking.findOne({ date: targetDate, seatNumber: s, status: 'active' });
                    if (!taken) {
                        seatNumber = s;
                        break;
                    }
                }
            }
            if (!seatNumber) {
                return res.status(400).json({ message: 'No seats available.' });
            }

            // Decrement floater pool
            floaterPool.bookedFloaters += 1;
            floaterPool.availableFloaters = floaterPool.totalFloaters - floaterPool.bookedFloaters;
            await floaterPool.save();
        }

        const booking = await Booking.create({
            userId: user._id,
            date: targetDate,
            seatNumber,
            type: eligibility.type,
            status: 'active'
        });

        const populatedBooking = await Booking.findById(booking._id).populate('userId', 'name email employeeId squad batch');

        // Emit socket event
        const io = req.app.get('io');
        if (io) {
            io.to('booking-room').emit('seat-booked', {
                date: targetDate,
                seatNumber,
                type: eligibility.type,
                userId: user._id,
                userName: user.name,
                floaterPoolCount: floaterPool.availableFloaters
            });
            io.to('booking-room').emit('floater-count-updated', {
                date: targetDate,
                availableFloaters: floaterPool.availableFloaters
            });
        }

        res.status(201).json({ booking: populatedBooking, floaterPool: { availableFloaters: floaterPool.availableFloaters } });
    } catch (error) {
        next(error);
    }
};

exports.releaseSeat = async (req, res, next) => {
    try {
        const { id } = req.params;
        const booking = await Booking.findById(id);

        if (!booking) return res.status(404).json({ message: 'Booking not found.' });
        if (booking.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to release this booking.' });
        }
        if (booking.status === 'released') {
            return res.status(400).json({ message: 'Booking already released.' });
        }

        booking.status = 'released';
        booking.releasedAt = new Date();
        await booking.save();

        // Increase floater pool
        let floaterPool = await FloaterPool.findOne({ date: booking.date });
        if (!floaterPool) {
            floaterPool = await FloaterPool.create({ date: booking.date, totalFloaters: 10, bookedFloaters: 0, availableFloaters: 10 });
        }

        if (booking.type === 'assigned') {
            floaterPool.totalFloaters += 1;
            floaterPool.availableFloaters = floaterPool.totalFloaters - floaterPool.bookedFloaters;
        } else {
            floaterPool.bookedFloaters -= 1;
            floaterPool.availableFloaters = floaterPool.totalFloaters - floaterPool.bookedFloaters;
        }
        await floaterPool.save();

        // Emit socket event
        const io = req.app.get('io');
        if (io) {
            io.to('booking-room').emit('seat-released', {
                date: booking.date,
                seatNumber: booking.seatNumber,
                userId: booking.userId,
                newFloaterCount: floaterPool.availableFloaters
            });
            io.to('booking-room').emit('floater-count-updated', {
                date: booking.date,
                availableFloaters: floaterPool.availableFloaters
            });
        }

        res.json({ message: 'Booking released successfully.', floaterPool: { availableFloaters: floaterPool.availableFloaters } });
    } catch (error) {
        next(error);
    }
};

exports.getMyBookings = async (req, res, next) => {
    try {
        const { status, limit = 20, page = 1 } = req.query;
        const filter = { userId: req.user._id };
        if (status) filter.status = status;

        const bookings = await Booking.find(filter)
            .sort({ date: -1 })
            .limit(parseInt(limit))
            .skip((parseInt(page) - 1) * parseInt(limit))
            .populate('userId', 'name email employeeId squad batch');

        const total = await Booking.countDocuments(filter);

        res.json({ bookings, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) });
    } catch (error) {
        next(error);
    }
};

exports.getAvailability = async (req, res, next) => {
    try {
        const { date } = req.params;
        const targetDate = startOfDay(new Date(date));
        const user = req.user;
        const now = new Date();

        const holidays = await Holiday.find({});
        const isHoliday = holidays.some(h => isSameDay(new Date(h.date), targetDate));

        let floaterPool = await FloaterPool.findOne({ date: targetDate });
        if (!floaterPool) {
            floaterPool = { totalFloaters: 10, bookedFloaters: 0, availableFloaters: 10 };
        }

        const bookedSeats = await Booking.find({ date: targetDate, status: 'active' })
            .populate('userId', 'name email employeeId squad batch');

        const isBatchDay = isBatchWorkingDay(user.batch, targetDate);
        const tomorrow = startOfDay(addDays(startOfDay(now), 1));
        const isBookingOpen = now.getHours() >= 15 && isSameDay(targetDate, tomorrow);

        const eligibility = canBookForDate(user, targetDate, now, holidays, floaterPool);

        res.json({
            date: targetDate,
            floaterPool,
            bookedSeats,
            isBatchDay,
            isBookingOpen,
            isHoliday,
            isWeekend: targetDate.getDay() === 0 || targetDate.getDay() === 6,
            eligibility
        });
    } catch (error) {
        next(error);
    }
};

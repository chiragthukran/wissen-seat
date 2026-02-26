const { startOfWeek, getDay, isSameDay, addDays, startOfDay, set } = require('date-fns');

const BASE_WEEK_A_START = new Date('2025-01-06T00:00:00.000Z');
const MS_PER_WEEK = 7 * 24 * 60 * 60 * 1000;

function getWeekType(date) {
    const weekStart = startOfWeek(new Date(date), { weekStartsOn: 1 });
    const weeksSinceBase = Math.floor((weekStart.getTime() - BASE_WEEK_A_START.getTime()) / MS_PER_WEEK);
    return ((weeksSinceBase % 2) + 2) % 2 === 0 ? 'A' : 'B';
}

function isBatchWorkingDay(batch, date) {
    const dayOfWeek = getDay(new Date(date));
    if (dayOfWeek === 0 || dayOfWeek === 6) return false;
    const weekType = getWeekType(date);
    if (weekType === 'A') {
        if (batch === 1) return [1, 2, 3].includes(dayOfWeek);
        if (batch === 2) return [4, 5].includes(dayOfWeek);
    } else {
        if (batch === 1) return [4, 5].includes(dayOfWeek);
        if (batch === 2) return [1, 2, 3].includes(dayOfWeek);
    }
    return false;
}

function getBatchForDay(date) {
    const dayOfWeek = getDay(new Date(date));
    if (dayOfWeek === 0 || dayOfWeek === 6) return null;
    const weekType = getWeekType(date);
    if (weekType === 'A') {
        if ([1, 2, 3].includes(dayOfWeek)) return 1;
        if ([4, 5].includes(dayOfWeek)) return 2;
    } else {
        if ([1, 2, 3].includes(dayOfWeek)) return 2;
        if ([4, 5].includes(dayOfWeek)) return 1;
    }
    return null;
}

function canBookForDate(user, targetDate, currentDateTime, holidays, floaterPool) {
    const now = new Date(currentDateTime);
    const target = startOfDay(new Date(targetDate));
    const tomorrow = startOfDay(addDays(startOfDay(now), 1));

    if (!isSameDay(target, tomorrow)) {
        return { canBook: false, reason: 'You can only book for tomorrow.' };
    }
    if (now.getHours() < 15) {
        return {
            canBook: false,
            reason: 'Booking opens at 3:00 PM today.',
            opensAt: set(now, { hours: 15, minutes: 0, seconds: 0, milliseconds: 0 })
        };
    }
    const dow = getDay(target);
    if (dow === 0 || dow === 6) {
        return { canBook: false, reason: 'Cannot book on weekends.' };
    }
    const isHoliday = holidays.some(h => isSameDay(new Date(h.date), target));
    if (isHoliday) {
        return { canBook: false, reason: 'This date is a public holiday.' };
    }
    const isMyBatchDay = isBatchWorkingDay(user.batch, target);
    if (isMyBatchDay) {
        return { canBook: true, type: 'assigned', seatNumber: user.assignedSeatNumber };
    } else {
        const available = floaterPool?.availableFloaters ?? 0;
        if (available <= 0) {
            return { canBook: false, reason: 'No floater seats available for this date.' };
        }
        return { canBook: true, type: 'floater', seatNumber: null, floatersLeft: available };
    }
}

module.exports = { getWeekType, isBatchWorkingDay, getBatchForDay, canBookForDate, BASE_WEEK_A_START };

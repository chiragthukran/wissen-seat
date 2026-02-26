const { startOfDay, format, addDays, isWeekend } = require('date-fns');

function normalizeDate(date) {
    return startOfDay(new Date(date));
}

function getNextWorkingDay(date) {
    let next = addDays(new Date(date), 1);
    while (isWeekend(next)) {
        next = addDays(next, 1);
    }
    return startOfDay(next);
}

function formatDateStr(date) {
    return format(new Date(date), 'yyyy-MM-dd');
}

function getTomorrowDate() {
    return startOfDay(addDays(new Date(), 1));
}

function isBookingWindowOpen() {
    return new Date().getHours() >= 15;
}

module.exports = { normalizeDate, getNextWorkingDay, formatDateStr, getTomorrowDate, isBookingWindowOpen };

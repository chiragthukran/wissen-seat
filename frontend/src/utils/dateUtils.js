import { format, isToday, isTomorrow, isPast, isFuture, differenceInMinutes } from 'date-fns';

export function formatDate(date) {
    return format(new Date(date), 'MMM dd, yyyy');
}

export function formatDateTime(date) {
    return format(new Date(date), 'MMM dd, yyyy HH:mm');
}

export function formatDayName(date) {
    return format(new Date(date), 'EEEE');
}

export function formatShortDay(date) {
    return format(new Date(date), 'EEE');
}

export function isDateToday(date) {
    return isToday(new Date(date));
}

export function isDateTomorrow(date) {
    return isTomorrow(new Date(date));
}

export function isDatePast(date) {
    return isPast(new Date(date));
}

export function isDateFuture(date) {
    return isFuture(new Date(date));
}

export function getTimeUntil3PM() {
    const now = new Date();
    const target = new Date();
    target.setHours(15, 0, 0, 0);
    if (now >= target) return { hours: 0, minutes: 0, seconds: 0, isOpen: true };
    const diff = target.getTime() - now.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    return { hours, minutes, seconds, isOpen: false };
}

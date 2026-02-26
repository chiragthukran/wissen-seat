import { startOfWeek, getDay, isSameDay, addDays, startOfDay, set, format } from 'date-fns';

const BASE_WEEK_A_START = new Date('2025-01-06T00:00:00.000Z');
const MS_PER_WEEK = 7 * 24 * 60 * 60 * 1000;

export function getWeekType(date) {
    const weekStart = startOfWeek(new Date(date), { weekStartsOn: 1 });
    const weeksSinceBase = Math.floor((weekStart.getTime() - BASE_WEEK_A_START.getTime()) / MS_PER_WEEK);
    return ((weeksSinceBase % 2) + 2) % 2 === 0 ? 'A' : 'B';
}

export function isBatchWorkingDay(batch, date) {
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

export function getBatchForDay(date) {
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

export function getWorkingDays(batch, weekType) {
    if (weekType === 'A') {
        return batch === 1 ? ['Monday', 'Tuesday', 'Wednesday'] : ['Thursday', 'Friday'];
    }
    return batch === 1 ? ['Thursday', 'Friday'] : ['Monday', 'Tuesday', 'Wednesday'];
}

export function formatDateStr(date) {
    return format(new Date(date), 'yyyy-MM-dd');
}

export function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
}

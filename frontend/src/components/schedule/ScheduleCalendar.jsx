import { Box, Typography, Paper, Chip, Grid } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { isBatchWorkingDay, getWeekType } from '../../utils/scheduleUtils';
import { format, startOfWeek, addWeeks, eachDayOfInterval, endOfWeek, isToday, getDay } from 'date-fns';
import { motion } from 'framer-motion';

export default function ScheduleCalendar({ weeks = 4 }) {
    const { user } = useAuth();

    const { data: holidays = [] } = useQuery({
        queryKey: ['holidays'],
        queryFn: async () => {
            const { data } = await api.get('/holidays');
            return data;
        },
    });

    const now = new Date();
    const start = startOfWeek(now, { weekStartsOn: 1 });
    const end = endOfWeek(addWeeks(start, weeks - 1), { weekStartsOn: 1 });
    const allDays = eachDayOfInterval({ start, end });

    const weekGroups = [];
    for (let w = 0; w < weeks; w++) {
        const weekStart = addWeeks(start, w);
        const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
        const days = eachDayOfInterval({ start: weekStart, end: weekEnd });
        weekGroups.push({ weekStart, weekType: getWeekType(weekStart), days });
    }

    const isHoliday = (date) => {
        return holidays.some(h =>
            format(new Date(h.date), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
        );
    };

    return (
        <Box>
            {weekGroups.map((week, wi) => (
                <Box key={wi} sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Typography variant="subtitle2" fontWeight={700}>
                            {format(week.weekStart, 'MMM dd')} — {format(week.days[week.days.length - 1], 'MMM dd')}
                        </Typography>
                        <Chip
                            label={`Week ${week.weekType}`}
                            size="small"
                            sx={{
                                height: 20, fontSize: 10, fontWeight: 700,
                                bgcolor: week.weekType === 'A' ? 'rgba(0,200,255,0.1)' : 'rgba(124,58,237,0.1)',
                                color: week.weekType === 'A' ? '#00C8FF' : '#A78BFA',
                            }}
                        />
                    </Box>

                    <Grid container spacing={1}>
                        {week.days.map((day, di) => {
                            const dayOfWeek = getDay(day);
                            const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
                            const holiday = isHoliday(day);
                            const isWorking = user ? isBatchWorkingDay(user.batch, day) : false;
                            const today = isToday(day);

                            return (
                                <Grid item xs={12 / 7} key={di}>
                                    <motion.div whileHover={{ scale: 1.05 }}>
                                        <Paper
                                            sx={{
                                                p: 1, textAlign: 'center',
                                                borderRadius: 1.5,
                                                border: today ? '2px solid #00C8FF' : '1px solid rgba(255,255,255,0.04)',
                                                bgcolor: isWeekend || holiday
                                                    ? 'rgba(255,255,255,0.02)'
                                                    : isWorking
                                                        ? 'rgba(0,200,255,0.04)'
                                                        : 'rgba(124,58,237,0.04)',
                                                opacity: isWeekend ? 0.4 : 1,
                                                minHeight: 60,
                                            }}
                                        >
                                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: 10 }}>
                                                {format(day, 'EEE')}
                                            </Typography>
                                            <Typography variant="body2" fontWeight={today ? 800 : 500} sx={{ color: today ? '#00C8FF' : 'text.primary' }}>
                                                {format(day, 'dd')}
                                            </Typography>
                                            {!isWeekend && (
                                                <Typography variant="caption" sx={{
                                                    fontSize: 8,
                                                    color: holiday ? '#F59E0B' : isWorking ? '#10B981' : '#94A3B8',
                                                    fontWeight: 600,
                                                }}>
                                                    {holiday ? '🏖️' : isWorking ? '✓ Work' : 'Off'}
                                                </Typography>
                                            )}
                                        </Paper>
                                    </motion.div>
                                </Grid>
                            );
                        })}
                    </Grid>
                </Box>
            ))}
        </Box>
    );
}

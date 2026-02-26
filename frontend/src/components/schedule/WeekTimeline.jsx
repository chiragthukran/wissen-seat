import { Box, Typography, Chip, Paper, Button, Tooltip } from '@mui/material';
import { Lock, BookmarkAdd } from '@mui/icons-material';
import { format, isToday, isTomorrow } from 'date-fns';
import { motion } from 'framer-motion';
import StatusChip from '../common/StatusChip';

export default function WeekTimeline({ schedule, onBookTomorrow }) {
    if (!schedule?.length) return null;

    return (
        <Box sx={{ display: 'flex', gap: 1.5, overflowX: 'auto', pb: 1, '::-webkit-scrollbar': { height: 4 } }}>
            {schedule.map((day, i) => {
                const date = new Date(day.date);
                const today = isToday(date);
                const tomorrow = isTomorrow(date);

                return (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        style={{ minWidth: 140 }}
                    >
                        <Paper
                            sx={{
                                p: 2,
                                borderRadius: 2,
                                border: today
                                    ? '2px solid #00C8FF'
                                    : '1px solid rgba(255,255,255,0.06)',
                                boxShadow: today ? '0 0 20px rgba(0,200,255,0.15)' : 'none',
                                opacity: day.status === 'weekend' || day.isHoliday ? 0.5 : 1,
                                background: today
                                    ? 'linear-gradient(135deg, rgba(0,200,255,0.08), rgba(0,102,255,0.04))'
                                    : 'linear-gradient(135deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01))',
                                position: 'relative',
                                overflow: 'hidden',
                            }}
                        >
                            {today && (
                                <Chip
                                    label="TODAY"
                                    size="small"
                                    sx={{
                                        position: 'absolute', top: 6, right: 6,
                                        height: 20, fontSize: 10, fontWeight: 800,
                                        bgcolor: 'rgba(0,200,255,0.15)', color: '#00C8FF',
                                    }}
                                />
                            )}

                            <Typography variant="body2" fontWeight={700}>
                                {day.dayName?.slice(0, 3)}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {format(date, 'MMM dd')}
                            </Typography>

                            <Box sx={{ mt: 1 }}>
                                <Chip
                                    label={
                                        day.isWeekend ? 'Weekend' :
                                            day.isHoliday ? day.holidayName || 'Holiday' :
                                                day.isWorkingDay ? `Batch ${day.batch} Day` :
                                                    'Off Day'
                                    }
                                    size="small"
                                    sx={{
                                        fontSize: 10, height: 22,
                                        bgcolor: day.isWorkingDay
                                            ? 'rgba(0,200,255,0.1)'
                                            : day.isHoliday
                                                ? 'rgba(245,158,11,0.1)'
                                                : 'rgba(255,255,255,0.04)',
                                        color: day.isWorkingDay
                                            ? '#00C8FF'
                                            : day.isHoliday
                                                ? '#F59E0B'
                                                : 'text.secondary',
                                    }}
                                />
                            </Box>

                            <Box sx={{ mt: 1 }}>
                                <StatusChip status={day.status} size="small" />
                            </Box>

                            {tomorrow && day.status !== 'weekend' && !day.isHoliday && (
                                <Box sx={{ mt: 1 }}>
                                    <Tooltip title={new Date().getHours() < 15 ? 'Booking opens at 3:00 PM' : 'Book for tomorrow'}>
                                        <span>
                                            <Button
                                                size="small"
                                                variant="outlined"
                                                onClick={onBookTomorrow}
                                                disabled={new Date().getHours() < 15}
                                                startIcon={new Date().getHours() < 15 ? <Lock fontSize="small" /> : <BookmarkAdd fontSize="small" />}
                                                sx={{ fontSize: 11, mt: 0.5, width: '100%' }}
                                            >
                                                Book
                                            </Button>
                                        </span>
                                    </Tooltip>
                                </Box>
                            )}
                        </Paper>
                    </motion.div>
                );
            })}
        </Box>
    );
}

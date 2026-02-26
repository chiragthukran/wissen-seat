import { useState } from 'react';
import {
    Box, Typography, Card, CardContent, ToggleButton, ToggleButtonGroup,
    Grid, Chip, Paper, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { format, startOfWeek, addWeeks, eachDayOfInterval, endOfWeek, getDay } from 'date-fns';
import { motion } from 'framer-motion';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { getWeekType, isBatchWorkingDay, getWorkingDays } from '../utils/scheduleUtils';
import ScheduleCalendar from '../components/schedule/ScheduleCalendar';

export default function Schedule() {
    const { user } = useAuth();
    const [view, setView] = useState('my');
    const weekType = getWeekType(new Date());
    const nextWeekType = weekType === 'A' ? 'B' : 'A';

    const now = new Date();
    const start = startOfWeek(now, { weekStartsOn: 1 });

    // Build full office schedule for next 4 weeks
    const officeSchedule = [];
    for (let w = 0; w < 4; w++) {
        const ws = addWeeks(start, w);
        const we = endOfWeek(ws, { weekStartsOn: 1 });
        const days = eachDayOfInterval({ start: ws, end: we }).filter(d => {
            const dow = getDay(d);
            return dow !== 0 && dow !== 6;
        });
        const wt = getWeekType(ws);
        officeSchedule.push({
            weekStart: ws,
            weekType: wt,
            days: days.map(d => ({
                date: d,
                dayName: format(d, 'EEE'),
                fullDate: format(d, 'MMM dd'),
                batch1Working: isBatchWorkingDay(1, d),
                batch2Working: isBatchWorkingDay(2, d),
            })),
        });
    }

    const workingDaysThisWeek = getWorkingDays(user?.batch, weekType);
    const workingDaysNextWeek = getWorkingDays(user?.batch, nextWeekType);

    return (
        <Box>
            <Typography variant="h4" fontWeight={800} sx={{ mb: 1 }}>Schedule</Typography>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <ToggleButtonGroup
                    value={view}
                    exclusive
                    onChange={(_, v) => v && setView(v)}
                    size="small"
                >
                    <ToggleButton value="my" sx={{ px: 3 }}>My Schedule</ToggleButton>
                    <ToggleButton value="office" sx={{ px: 3 }}>Full Office</ToggleButton>
                </ToggleButtonGroup>
            </Box>

            {/* Schedule Info Card */}
            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
                        <Chip
                            label={`Batch ${user?.batch}`}
                            sx={{ bgcolor: 'rgba(0,200,255,0.1)', color: '#00C8FF', fontWeight: 700 }}
                        />
                        <Chip
                            label={`Squad ${user?.squad}`}
                            sx={{ bgcolor: 'rgba(124,58,237,0.1)', color: '#A78BFA', fontWeight: 700 }}
                        />
                        <Chip
                            label={`Week ${weekType}`}
                            sx={{
                                bgcolor: weekType === 'A' ? 'rgba(0,200,255,0.1)' : 'rgba(124,58,237,0.1)',
                                color: weekType === 'A' ? '#00C8FF' : '#A78BFA',
                                fontWeight: 700,
                            }}
                        />
                    </Box>
                    <Box sx={{ mt: 2, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        <Box>
                            <Typography variant="caption" color="text.secondary">This Week (Week {weekType})</Typography>
                            <Typography variant="body2" fontWeight={600}>Working: {workingDaysThisWeek.join(', ')}</Typography>
                        </Box>
                        <Box>
                            <Typography variant="caption" color="text.secondary">Next Week (Week {nextWeekType})</Typography>
                            <Typography variant="body2" fontWeight={600}>Working: {workingDaysNextWeek.join(', ')}</Typography>
                        </Box>
                    </Box>
                </CardContent>
            </Card>

            {view === 'my' ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>4-Week Calendar</Typography>
                            <ScheduleCalendar weeks={4} />
                        </CardContent>
                    </Card>
                </motion.div>
            ) : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {officeSchedule.map((week, wi) => (
                        <Card key={wi} sx={{ mb: 2 }}>
                            <CardContent>
                                <Box sx={{ display: 'flex', gap: 1, mb: 2, alignItems: 'center' }}>
                                    <Typography variant="subtitle1" fontWeight={700}>
                                        {format(week.weekStart, 'MMM dd')} — Week
                                    </Typography>
                                    <Chip
                                        label={week.weekType}
                                        size="small"
                                        sx={{
                                            fontWeight: 800,
                                            bgcolor: week.weekType === 'A' ? 'rgba(0,200,255,0.1)' : 'rgba(124,58,237,0.1)',
                                            color: week.weekType === 'A' ? '#00C8FF' : '#A78BFA',
                                        }}
                                    />
                                </Box>
                                <TableContainer>
                                    <Table size="small">
                                        <TableHead>
                                            <TableRow>
                                                <TableCell sx={{ fontWeight: 700, width: 120 }}>Day</TableCell>
                                                <TableCell sx={{ fontWeight: 700, textAlign: 'center' }}>Batch 1</TableCell>
                                                <TableCell sx={{ fontWeight: 700, textAlign: 'center' }}>Batch 2</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {week.days.map((day, di) => (
                                                <TableRow key={di}>
                                                    <TableCell>
                                                        <Typography variant="body2" fontWeight={600}>{day.dayName}</Typography>
                                                        <Typography variant="caption" color="text.secondary">{day.fullDate}</Typography>
                                                    </TableCell>
                                                    <TableCell align="center">
                                                        <Chip
                                                            label={day.batch1Working ? '✓ In Office' : '— Off'}
                                                            size="small"
                                                            sx={{
                                                                bgcolor: day.batch1Working ? 'rgba(0,200,255,0.1)' : 'rgba(255,255,255,0.03)',
                                                                color: day.batch1Working ? '#00C8FF' : '#64748B',
                                                                fontWeight: 600,
                                                            }}
                                                        />
                                                    </TableCell>
                                                    <TableCell align="center">
                                                        <Chip
                                                            label={day.batch2Working ? '✓ In Office' : '— Off'}
                                                            size="small"
                                                            sx={{
                                                                bgcolor: day.batch2Working ? 'rgba(124,58,237,0.1)' : 'rgba(255,255,255,0.03)',
                                                                color: day.batch2Working ? '#A78BFA' : '#64748B',
                                                                fontWeight: 600,
                                                            }}
                                                        />
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </CardContent>
                        </Card>
                    ))}
                </motion.div>
            )}
        </Box>
    );
}

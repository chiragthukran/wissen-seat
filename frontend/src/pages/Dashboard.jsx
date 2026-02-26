import { useState, useMemo } from 'react';
import { Box, Typography, Card, CardContent, Grid, Chip, Button, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { FiberManualRecord, EventAvailable, AirlineSeatReclineNormal, Pool, Schedule } from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { format, addDays, startOfDay } from 'date-fns';
import { motion } from 'framer-motion';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { isBatchWorkingDay, getWeekType, getWorkingDays, getGreeting } from '../utils/scheduleUtils';
import useBookingWindow from '../hooks/useBookingWindow';
import useSchedule from '../hooks/useSchedule';
import AnimatedCounter from '../components/common/AnimatedCounter';
import CountdownTimer from '../components/common/CountdownTimer';
import SeatGrid from '../components/seats/SeatGrid';
import WeekTimeline from '../components/schedule/WeekTimeline';
import BookingModal from '../components/booking/BookingModal';

const USPs = [
    { icon: '🧠', title: 'Smart Floater Pool', color: '#00C8FF' },
    { icon: '⚡', title: 'Real-Time Updates', color: '#F59E0B' },
    { icon: '📊', title: 'Zero Seat Waste', color: '#10B981' },
    { icon: '🔄', title: 'Auto-Rotation', color: '#7C3AED' },
];

export default function Dashboard() {
    const { user } = useAuth();
    const { isOpen, timeLeft } = useBookingWindow();
    const { myWeek } = useSchedule();
    const [seatMapDate, setSeatMapDate] = useState('today');
    const [bookingModalOpen, setBookingModalOpen] = useState(false);

    const today = startOfDay(new Date());
    const tomorrow = addDays(today, 1);
    const selectedDate = seatMapDate === 'today' ? today : tomorrow;
    const dateStr = format(selectedDate, 'yyyy-MM-dd');

    const weekType = getWeekType(new Date());
    const isBatchDay = isBatchWorkingDay(user?.batch, today);
    const isTomorrowBatchDay = isBatchWorkingDay(user?.batch, tomorrow);
    const isWeekend = [0, 6].includes(new Date().getDay());

    const { data: availability } = useQuery({
        queryKey: ['availability', format(tomorrow, 'yyyy-MM-dd')],
        queryFn: async () => {
            const { data } = await api.get(`/bookings/availability/${format(tomorrow, 'yyyy-MM-dd')}`);
            return data;
        },
    });

    const { data: todayAvail } = useQuery({
        queryKey: ['availability', format(today, 'yyyy-MM-dd')],
        queryFn: async () => {
            const { data } = await api.get(`/bookings/availability/${format(today, 'yyyy-MM-dd')}`);
            return data;
        },
    });

    const myTodayBooking = todayAvail?.bookedSeats?.find(
        b => (b.userId?._id || b.userId) === user?._id
    );
    const myTomorrowBooking = availability?.bookedSeats?.find(
        b => (b.userId?._id || b.userId) === user?._id
    );

    const workingDays = user ? getWorkingDays(user.batch, weekType) : [];

    const statusText = isWeekend ? 'WEEKEND' : isBatchDay ? 'YOUR BATCH DAY' : 'OFF DAY';
    const statusColor = isWeekend ? '#7C3AED' : isBatchDay ? '#00C8FF' : '#94A3B8';

    return (
        <Box>
            {/* Header Greeting */}
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
                <Box sx={{ mb: 3 }}>
                    <Typography variant="h4" fontWeight={800}>
                        {getGreeting()}, {user?.name?.split(' ')[0]} 👋
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {format(new Date(), 'EEEE, MMMM dd, yyyy')} • Week {weekType} • Batch {user?.batch}
                    </Typography>
                </Box>
            </motion.div>

            {/* Status Cards */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
                {/* Card 1: Today's Status */}
                <Grid item xs={12} sm={6} md={3}>
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                        <Card sx={{
                            height: '100%',
                            border: isBatchDay ? '1px solid rgba(0,200,255,0.2)' : undefined,
                            animation: isBatchDay ? 'borderPulse 2s infinite' : 'none',
                            '@keyframes borderPulse': {
                                '0%, 100%': { borderColor: 'rgba(0,200,255,0.2)' },
                                '50%': { borderColor: 'rgba(0,200,255,0.5)' },
                            },
                        }}>
                            <CardContent>
                                <Typography variant="overline" color="text.secondary" sx={{ fontSize: 10 }}>
                                    Today's Status
                                </Typography>
                                <Chip
                                    label={statusText}
                                    sx={{
                                        mt: 1, display: 'block', width: 'fit-content',
                                        bgcolor: `${statusColor}15`,
                                        color: statusColor,
                                        fontWeight: 800, fontSize: 13,
                                        border: `1px solid ${statusColor}33`,
                                    }}
                                />
                                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                                    Batch {user?.batch} • Week {weekType}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" display="block">
                                    Working: {workingDays.join(', ')}
                                </Typography>
                            </CardContent>
                        </Card>
                    </motion.div>
                </Grid>

                {/* Card 2: Your Seat */}
                <Grid item xs={12} sm={6} md={3}>
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                        <Card sx={{ height: '100%' }}>
                            <CardContent>
                                <Typography variant="overline" color="text.secondary" sx={{ fontSize: 10 }}>
                                    Your Seat
                                </Typography>
                                <Typography variant="h3" fontWeight={800} sx={{ color: '#00C8FF', mt: 0.5 }}>
                                    {user?.assignedSeatNumber}
                                </Typography>
                                <Chip
                                    label={
                                        myTodayBooking ? 'Booked ✓' :
                                            !isBatchDay ? 'N/A — Off Day' :
                                                'Not Booked'
                                    }
                                    size="small"
                                    sx={{
                                        mt: 1,
                                        bgcolor: myTodayBooking ? 'rgba(16,185,129,0.15)' : !isBatchDay ? 'rgba(148,163,184,0.1)' : 'rgba(239,68,68,0.15)',
                                        color: myTodayBooking ? '#10B981' : !isBatchDay ? '#94A3B8' : '#EF4444',
                                        fontWeight: 600,
                                    }}
                                />
                            </CardContent>
                        </Card>
                    </motion.div>
                </Grid>

                {/* Card 3: Floater Pool */}
                <Grid item xs={12} sm={6} md={3}>
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                        <Card sx={{ height: '100%' }}>
                            <CardContent>
                                <Typography variant="overline" color="text.secondary" sx={{ fontSize: 10 }}>
                                    Floater Pool (Tomorrow)
                                </Typography>
                                <AnimatedCounter
                                    value={availability?.floaterPool?.availableFloaters ?? 10}
                                    variant="h3"
                                    fontWeight={800}
                                    sx={{ color: '#7C3AED', mt: 0.5 }}
                                />
                                <Box sx={{ mt: 1 }}>
                                    <Box sx={{
                                        width: '100%', height: 6, borderRadius: 3,
                                        bgcolor: 'rgba(124,58,237,0.1)',
                                        overflow: 'hidden',
                                    }}>
                                        <Box sx={{
                                            width: `${((availability?.floaterPool?.bookedFloaters ?? 0) / (availability?.floaterPool?.totalFloaters ?? 10)) * 100}%`,
                                            height: '100%',
                                            borderRadius: 3,
                                            background: 'linear-gradient(90deg, #7C3AED, #A78BFA)',
                                            transition: 'width 0.5s ease',
                                        }} />
                                    </Box>
                                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                                        {availability?.floaterPool?.bookedFloaters ?? 0} / {availability?.floaterPool?.totalFloaters ?? 10} booked
                                    </Typography>
                                </Box>
                            </CardContent>
                        </Card>
                    </motion.div>
                </Grid>

                {/* Card 4: Booking Window */}
                <Grid item xs={12} sm={6} md={3}>
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
                        <Card sx={{ height: '100%' }}>
                            <CardContent>
                                <Typography variant="overline" color="text.secondary" sx={{ fontSize: 10 }}>
                                    Booking Window
                                </Typography>
                                {myTomorrowBooking ? (
                                    <Box sx={{ mt: 1 }}>
                                        <Chip
                                            label="Booked for Tomorrow ✓"
                                            sx={{
                                                bgcolor: 'rgba(16,185,129,0.15)',
                                                color: '#10B981',
                                                fontWeight: 700,
                                            }}
                                        />
                                        <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                                            Seat {myTomorrowBooking.seatNumber}
                                        </Typography>
                                    </Box>
                                ) : isOpen ? (
                                    <Box sx={{ mt: 1 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                            <FiberManualRecord sx={{
                                                fontSize: 10, color: '#10B981',
                                                animation: 'blink 1.5s infinite',
                                                '@keyframes blink': {
                                                    '0%, 100%': { opacity: 1 },
                                                    '50%': { opacity: 0.3 },
                                                },
                                            }} />
                                            <Typography variant="body2" fontWeight={700} sx={{ color: '#10B981' }}>
                                                Booking OPEN
                                            </Typography>
                                        </Box>
                                        <Button
                                            size="small"
                                            variant="contained"
                                            onClick={() => setBookingModalOpen(true)}
                                            sx={{ mt: 1, fontSize: 12 }}
                                        >
                                            Book Tomorrow
                                        </Button>
                                    </Box>
                                ) : (
                                    <Box sx={{ mt: 1 }}>
                                        <Typography variant="caption" color="text.secondary" display="block">
                                            Opens in
                                        </Typography>
                                        <Typography variant="h5" fontWeight={700} sx={{ color: '#F59E0B', fontFamily: '"DM Sans"' }}>
                                            {String(timeLeft.hours).padStart(2, '0')}:{String(timeLeft.minutes).padStart(2, '0')}:{String(timeLeft.seconds).padStart(2, '0')}
                                        </Typography>
                                    </Box>
                                )}
                            </CardContent>
                        </Card>
                    </motion.div>
                </Grid>
            </Grid>

            {/* Seat Map */}
            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="h6" fontWeight={700}>
                                Office Floor Plan
                            </Typography>
                            <Chip
                                icon={<FiberManualRecord sx={{ fontSize: 8, color: '#10B981' }} />}
                                label="Live"
                                size="small"
                                sx={{
                                    height: 22,
                                    bgcolor: 'rgba(16,185,129,0.1)',
                                    color: '#10B981',
                                    animation: 'pulse 2s infinite',
                                    '@keyframes pulse': { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.6 } },
                                }}
                            />
                        </Box>
                        <ToggleButtonGroup
                            value={seatMapDate}
                            exclusive
                            onChange={(_, v) => v && setSeatMapDate(v)}
                            size="small"
                        >
                            <ToggleButton value="today" sx={{ fontSize: 12, px: 2 }}>Today</ToggleButton>
                            <ToggleButton value="tomorrow" sx={{ fontSize: 12, px: 2 }}>Tomorrow</ToggleButton>
                        </ToggleButtonGroup>
                    </Box>
                    <SeatGrid date={selectedDate} interactive={seatMapDate === 'tomorrow'} />
                </CardContent>
            </Card>

            {/* Week Timeline */}
            {myWeek.data?.schedule && (
                <Card sx={{ mb: 3 }}>
                    <CardContent>
                        <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                            This Week's Schedule
                        </Typography>
                        <WeekTimeline
                            schedule={myWeek.data.schedule}
                            onBookTomorrow={() => setBookingModalOpen(true)}
                        />
                    </CardContent>
                </Card>
            )}

            {/* USP Banner */}
            <Box sx={{
                display: 'flex', gap: 2, overflowX: 'auto', pb: 1,
                '::-webkit-scrollbar': { height: 4 },
            }}>
                {USPs.map((usp, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        style={{ minWidth: 180 }}
                    >
                        <Card sx={{
                            background: `linear-gradient(135deg, ${usp.color}08, ${usp.color}04)`,
                            border: `1px solid ${usp.color}20`,
                        }}>
                            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 }, textAlign: 'center' }}>
                                <Typography variant="h5">{usp.icon}</Typography>
                                <Typography variant="caption" fontWeight={700} sx={{ color: usp.color }}>
                                    {usp.title}
                                </Typography>
                            </CardContent>
                        </Card>
                    </motion.div>
                ))}
            </Box>

            <BookingModal
                open={bookingModalOpen}
                onClose={() => setBookingModalOpen(false)}
                seatInfo={{ date: format(tomorrow, 'yyyy-MM-dd') }}
                eligibility={availability?.eligibility}
            />
        </Box>
    );
}

import { Box, Typography, Card, CardContent, Grid, Chip, Skeleton } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { format, startOfDay } from 'date-fns';
import { motion } from 'framer-motion';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line, ReferenceLine
} from 'recharts';
import api from '../../api/axios';
import AnimatedCounter from '../../components/common/AnimatedCounter';
import SeatGrid from '../../components/seats/SeatGrid';

const COLORS = ['#00C8FF', '#7C3AED', '#334155'];

export default function AdminDashboard() {
    const { data, isLoading } = useQuery({
        queryKey: ['admin-dashboard'],
        queryFn: async () => { const { data } = await api.get('/admin/dashboard'); return data; },
        refetchInterval: 30000,
    });

    if (isLoading) {
        return <Box>{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} height={120} sx={{ mb: 2, borderRadius: 2 }} />)}</Box>;
    }

    const weekChartData = (data?.weekStats || []).filter(d => {
        const dow = new Date(d.date).getDay();
        return dow !== 0 && dow !== 6;
    }).map(d => ({
        name: d.dayName,
        Assigned: d.assignedBooked,
        Floater: d.floaterBooked,
        Empty: 60 - d.totalBooked,
    }));

    const pieData = [
        { name: 'Batch 1', value: data?.batchBreakdown?.batch1 || 0 },
        { name: 'Batch 2', value: data?.batchBreakdown?.batch2 || 0 },
    ];

    const trendData = (data?.monthlyTrend || []).slice(-14).map(d => ({
        date: format(new Date(d.date), 'MMM dd'),
        occupancy: d.percentage,
    }));

    return (
        <Box>
            <Typography variant="h4" fontWeight={800} sx={{ mb: 3 }}>Admin Dashboard</Typography>

            {/* KPI Cards */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
                {[
                    { label: "Today's Occupancy", value: data?.todayOccupancy || 0, suffix: '/60', color: '#00C8FF' },
                    { label: 'Floater Utilization', value: data?.floaterPool?.bookedFloaters || 0, suffix: `/${data?.floaterPool?.totalFloaters || 10}`, color: '#7C3AED' },
                    { label: 'Bookings Today', value: data?.todayOccupancy || 0, color: '#10B981' },
                    { label: 'Available Floaters', value: data?.floaterPool?.availableFloaters ?? 10, color: '#F59E0B' },
                ].map((kpi, i) => (
                    <Grid item xs={6} md={3} key={i}>
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                            <Card>
                                <CardContent sx={{ textAlign: 'center', py: 2 }}>
                                    <AnimatedCounter
                                        value={kpi.value}
                                        variant="h3" fontWeight={800}
                                        suffix={kpi.suffix || ''}
                                        sx={{ color: kpi.color }}
                                    />
                                    <Typography variant="caption" color="text.secondary">{kpi.label}</Typography>
                                </CardContent>
                            </Card>
                        </motion.div>
                    </Grid>
                ))}
            </Grid>

            {/* Charts Row */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} md={6}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Weekly Utilization</Typography>
                            <ResponsiveContainer width="100%" height={250}>
                                <BarChart data={weekChartData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                                    <XAxis dataKey="name" stroke="#94A3B8" fontSize={12} />
                                    <YAxis stroke="#94A3B8" fontSize={12} />
                                    <Tooltip
                                        contentStyle={{ background: '#0F1629', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8 }}
                                    />
                                    <Legend />
                                    <Bar dataKey="Assigned" stackId="a" fill="#00C8FF" radius={[0, 0, 0, 0]} />
                                    <Bar dataKey="Floater" stackId="a" fill="#7C3AED" radius={[0, 0, 0, 0]} />
                                    <Bar dataKey="Empty" stackId="a" fill="#334155" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={3}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent>
                            <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Batch Distribution</Typography>
                            <ResponsiveContainer width="100%" height={200}>
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        cx="50%" cy="50%"
                                        innerRadius={50} outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                        label={({ name, value }) => `${name}: ${value}`}
                                    >
                                        {pieData.map((_, i) => (
                                            <Cell key={i} fill={COLORS[i]} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ background: '#0F1629', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8 }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={3}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent>
                            <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Trend (14d)</Typography>
                            <ResponsiveContainer width="100%" height={200}>
                                <LineChart data={trendData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                                    <XAxis dataKey="date" stroke="#94A3B8" fontSize={10} interval={2} />
                                    <YAxis stroke="#94A3B8" fontSize={10} domain={[0, 100]} />
                                    <Tooltip contentStyle={{ background: '#0F1629', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8 }} />
                                    <ReferenceLine y={80} stroke="#F59E0B" strokeDasharray="3 3" label={{ value: '80% target', fill: '#F59E0B', fontSize: 10 }} />
                                    <Line type="monotone" dataKey="occupancy" stroke="#00C8FF" strokeWidth={2} dot={false} />
                                </LineChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Live Seat Map */}
            <Card>
                <CardContent>
                    <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                        Today's Live Seat Map
                    </Typography>
                    <SeatGrid date={new Date()} interactive={false} />
                </CardContent>
            </Card>
        </Box>
    );
}

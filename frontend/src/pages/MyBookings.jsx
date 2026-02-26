import { useState } from 'react';
import {
    Box, Typography, Card, CardContent, Tabs, Tab, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, Paper, Button, Dialog, DialogTitle,
    DialogContent, DialogActions, Grid, Chip, Skeleton, Alert
} from '@mui/material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import BookingCard from '../components/booking/BookingCard';
import StatusChip from '../components/common/StatusChip';
import AnimatedCounter from '../components/common/AnimatedCounter';
import toast from 'react-hot-toast';

export default function MyBookings() {
    const [tab, setTab] = useState(0);
    const [releaseDialog, setReleaseDialog] = useState(null);
    const queryClient = useQueryClient();

    const { data: activeData, isLoading: activeLoading } = useQuery({
        queryKey: ['my-bookings', 'active'],
        queryFn: async () => { const { data } = await api.get('/bookings/my?status=active&limit=50'); return data; },
    });

    const { data: allData } = useQuery({
        queryKey: ['my-bookings', 'all'],
        queryFn: async () => { const { data } = await api.get('/bookings/my?limit=50'); return data; },
    });

    const releaseMutation = useMutation({
        mutationFn: async (bookingId) => {
            const { data } = await api.post(`/bookings/release/${bookingId}`);
            return data;
        },
        onSuccess: () => {
            toast.success('Booking released successfully');
            queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
            queryClient.invalidateQueries({ queryKey: ['availability'] });
            setReleaseDialog(null);
        },
        onError: (err) => toast.error(err.response?.data?.message || 'Release failed'),
    });

    const activeBookings = activeData?.bookings?.filter(b => new Date(b.date) >= new Date(new Date().setHours(0, 0, 0, 0))) || [];
    const pastBookings = allData?.bookings?.filter(b => new Date(b.date) < new Date(new Date().setHours(0, 0, 0, 0))) || [];
    const releasedBookings = allData?.bookings?.filter(b => b.status === 'released') || [];

    const totalThisMonth = allData?.bookings?.filter(b => {
        const d = new Date(b.date);
        const now = new Date();
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length || 0;
    const floaterCount = allData?.bookings?.filter(b => b.type === 'floater').length || 0;

    return (
        <Box>
            <Typography variant="h4" fontWeight={800} sx={{ mb: 3 }}>My Bookings</Typography>

            <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={6} md={3}>
                    <Card>
                        <CardContent sx={{ textAlign: 'center', py: 2 }}>
                            <AnimatedCounter value={totalThisMonth} variant="h4" fontWeight={800} sx={{ color: '#00C8FF' }} />
                            <Typography variant="caption" color="text.secondary">This Month</Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={6} md={3}>
                    <Card>
                        <CardContent sx={{ textAlign: 'center', py: 2 }}>
                            <AnimatedCounter value={floaterCount} variant="h4" fontWeight={800} sx={{ color: '#7C3AED' }} />
                            <Typography variant="caption" color="text.secondary">Floater Bookings</Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={6} md={3}>
                    <Card>
                        <CardContent sx={{ textAlign: 'center', py: 2 }}>
                            <AnimatedCounter value={releasedBookings.length} variant="h4" fontWeight={800} sx={{ color: '#F59E0B' }} />
                            <Typography variant="caption" color="text.secondary">Released Early</Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={6} md={3}>
                    <Card>
                        <CardContent sx={{ textAlign: 'center', py: 2 }}>
                            <AnimatedCounter
                                value={totalThisMonth > 0 ? Math.round(((totalThisMonth - releasedBookings.length) / Math.max(totalThisMonth, 1)) * 100) : 0}
                                variant="h4" fontWeight={800} suffix="%" sx={{ color: '#10B981' }}
                            />
                            <Typography variant="caption" color="text.secondary">Attendance Rate</Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
                <Tab label={`Upcoming (${activeBookings.length})`} />
                <Tab label={`Past (${pastBookings.length})`} />
                <Tab label={`Released (${releasedBookings.length})`} />
            </Tabs>

            {tab === 0 && (
                <Box>
                    {activeLoading ? (
                        Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} height={80} sx={{ mb: 1, borderRadius: 2 }} />)
                    ) : activeBookings.length === 0 ? (
                        <Alert severity="info" sx={{ borderRadius: 2 }}>No upcoming bookings</Alert>
                    ) : (
                        <AnimatePresence>
                            {activeBookings.map(booking => (
                                <motion.div key={booking._id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                    <BookingCard booking={booking} onRelease={() => setReleaseDialog(booking)} />
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    )}
                </Box>
            )}

            {tab === 1 && (
                <TableContainer component={Paper} sx={{ borderRadius: 2, bgcolor: 'background.paper' }}>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Seat</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Type</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {pastBookings.map(b => (
                                <TableRow key={b._id}>
                                    <TableCell>{format(new Date(b.date), 'MMM dd, yyyy')}</TableCell>
                                    <TableCell><Chip label={b.seatNumber} size="small" /></TableCell>
                                    <TableCell><StatusChip status={b.type} /></TableCell>
                                    <TableCell><StatusChip status={b.status} /></TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            {tab === 2 && (
                <Box>
                    {releasedBookings.length === 0 ? (
                        <Alert severity="info" sx={{ borderRadius: 2 }}>No released bookings</Alert>
                    ) : (
                        releasedBookings.map(booking => (
                            <BookingCard key={booking._id} booking={booking} compact />
                        ))
                    )}
                </Box>
            )}

            {/* Release Confirmation */}
            <Dialog
                open={!!releaseDialog}
                onClose={() => setReleaseDialog(null)}
                PaperProps={{ sx: { bgcolor: '#0F1629', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 3 } }}
            >
                <DialogTitle fontWeight={700}>Release Booking?</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" color="text.secondary">
                        Are you sure you want to release Seat {releaseDialog?.seatNumber} on{' '}
                        {releaseDialog?.date && format(new Date(releaseDialog.date), 'EEEE, MMM dd')}?
                    </Typography>
                    {releaseDialog?.type === 'assigned' && (
                        <Alert severity="warning" sx={{ mt: 2, borderRadius: 2 }}>
                            This is your batch day — your seat will be added to the floater pool.
                        </Alert>
                    )}
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setReleaseDialog(null)} variant="outlined" sx={{ color: 'text.secondary' }}>
                        Cancel
                    </Button>
                    <Button
                        onClick={() => releaseMutation.mutate(releaseDialog._id)}
                        variant="contained"
                        color="error"
                        disabled={releaseMutation.isPending}
                    >
                        {releaseMutation.isPending ? 'Releasing...' : 'Confirm Release'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

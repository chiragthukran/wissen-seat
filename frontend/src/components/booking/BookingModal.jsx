import { useState } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, Typography, Box, Chip, CircularProgress, Alert
} from '@mui/material';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';

export default function BookingModal({ open, onClose, seatInfo, eligibility }) {
    const queryClient = useQueryClient();
    const [error, setError] = useState('');

    const bookMutation = useMutation({
        mutationFn: async () => {
            const { data } = await api.post('/bookings/book', { date: seatInfo?.date });
            return data;
        },
        onSuccess: (data) => {
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#00C8FF', '#7C3AED', '#10B981'],
            });
            toast.success(`🎉 Seat ${data.booking.seatNumber} booked for tomorrow!`);
            queryClient.invalidateQueries({ queryKey: ['availability'] });
            queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
            queryClient.invalidateQueries({ queryKey: ['seat-map'] });
            queryClient.invalidateQueries({ queryKey: ['my-week'] });
            onClose();
        },
        onError: (err) => {
            const msg = err.response?.data?.message || 'Booking failed. Please try again.';
            setError(msg);
            toast.error(`❌ ${msg}`);
        },
    });

    const canBook = eligibility?.canBook;
    const isFloater = eligibility?.type === 'floater';

    return (
        <AnimatePresence>
            {open && (
                <Dialog
                    open={open}
                    onClose={onClose}
                    maxWidth="sm"
                    fullWidth
                    PaperProps={{
                        sx: {
                            bgcolor: '#0F1629',
                            border: '1px solid rgba(255,255,255,0.08)',
                            borderRadius: 3,
                        },
                    }}
                >
                    <DialogTitle sx={{ fontWeight: 700 }}>
                        Confirm Booking
                    </DialogTitle>
                    <DialogContent>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                                <Box
                                    sx={{
                                        width: 64, height: 64,
                                        borderRadius: 2,
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        background: isFloater
                                            ? 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(91,33,182,0.2))'
                                            : 'linear-gradient(135deg, rgba(0,200,255,0.2), rgba(0,102,255,0.2))',
                                        border: `2px solid ${isFloater ? '#7C3AED' : '#00C8FF'}`,
                                    }}
                                >
                                    <Typography variant="h4" fontWeight={800} sx={{ color: isFloater ? '#A78BFA' : '#00C8FF' }}>
                                        {eligibility?.seatNumber || '?'}
                                    </Typography>
                                </Box>
                                <Box>
                                    <Typography variant="h6" fontWeight={700}>
                                        {seatInfo?.date}
                                    </Typography>
                                    <Chip
                                        label={isFloater ? 'Floater Seat' : 'Assigned Seat'}
                                        size="small"
                                        sx={{
                                            bgcolor: isFloater ? 'rgba(124,58,237,0.15)' : 'rgba(0,200,255,0.15)',
                                            color: isFloater ? '#A78BFA' : '#00C8FF',
                                            fontWeight: 600, mt: 0.5,
                                        }}
                                    />
                                </Box>
                            </Box>

                            {isFloater && (
                                <Alert severity="warning" sx={{ borderRadius: 2 }}>
                                    This is <strong>NOT</strong> your scheduled batch day. You are booking a floater seat.
                                    {eligibility?.floatersLeft && ` (${eligibility.floatersLeft} remaining)`}
                                </Alert>
                            )}

                            {!canBook && (
                                <Alert severity="error" sx={{ borderRadius: 2 }}>
                                    {eligibility?.reason || 'Cannot book at this time.'}
                                </Alert>
                            )}

                            {error && (
                                <Alert severity="error" sx={{ borderRadius: 2 }}>
                                    {error}
                                </Alert>
                            )}
                        </Box>
                    </DialogContent>
                    <DialogActions sx={{ p: 2 }}>
                        <Button onClick={onClose} variant="outlined" sx={{ color: 'text.secondary', borderColor: 'rgba(255,255,255,0.12)' }}>
                            Cancel
                        </Button>
                        <Button
                            onClick={() => { setError(''); bookMutation.mutate(); }}
                            variant="contained"
                            disabled={!canBook || bookMutation.isPending}
                            startIcon={bookMutation.isPending ? <CircularProgress size={16} /> : null}
                        >
                            {bookMutation.isPending ? 'Booking...' : 'Confirm Booking'}
                        </Button>
                    </DialogActions>
                </Dialog>
            )}
        </AnimatePresence>
    );
}

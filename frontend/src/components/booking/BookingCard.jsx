import { Card, CardContent, Typography, Box, Chip, IconButton, Tooltip } from '@mui/material';
import { Cancel } from '@mui/icons-material';
import { format } from 'date-fns';
import StatusChip from '../common/StatusChip';
import { motion } from 'framer-motion';

export default function BookingCard({ booking, onRelease, compact = false }) {
    const date = new Date(booking.date);

    return (
        <motion.div whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 300 }}>
            <Card sx={{ mb: 1.5 }}>
                <CardContent sx={{ p: compact ? 1.5 : 2, '&:last-child': { pb: compact ? 1.5 : 2 } }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Box>
                            <Typography variant={compact ? 'body2' : 'h6'} fontWeight={700}>
                                {format(date, 'EEEE, MMM dd')}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1, mt: 0.5, alignItems: 'center' }}>
                                <Chip
                                    label={`Seat ${booking.seatNumber}`}
                                    size="small"
                                    sx={{
                                        bgcolor: booking.type === 'floater' ? 'rgba(124,58,237,0.15)' : 'rgba(0,200,255,0.15)',
                                        color: booking.type === 'floater' ? '#A78BFA' : '#00C8FF',
                                        fontWeight: 700,
                                    }}
                                />
                                <StatusChip status={booking.type} />
                                <StatusChip status={booking.status} />
                            </Box>
                        </Box>

                        {booking.status === 'active' && onRelease && (
                            <Tooltip title="Release this booking">
                                <IconButton
                                    onClick={() => onRelease(booking)}
                                    size="small"
                                    sx={{
                                        color: '#EF4444',
                                        '&:hover': { bgcolor: 'rgba(239,68,68,0.1)' },
                                    }}
                                >
                                    <Cancel />
                                </IconButton>
                            </Tooltip>
                        )}
                    </Box>
                </CardContent>
            </Card>
        </motion.div>
    );
}

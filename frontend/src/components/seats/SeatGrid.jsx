import { useState } from 'react';
import { Box, Typography, Chip, Skeleton } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import SeatCell from './SeatCell';
import FloaterZone from './FloaterZone';
import BookingModal from '../booking/BookingModal';
import { isBatchWorkingDay } from '../../utils/scheduleUtils';
import { format } from 'date-fns';

export default function SeatGrid({ date, interactive = true, highlightUserId }) {
    const { user } = useAuth();
    const [selectedSeat, setSelectedSeat] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);

    const dateStr = format(new Date(date), 'yyyy-MM-dd');

    const { data, isLoading } = useQuery({
        queryKey: ['availability', dateStr],
        queryFn: async () => {
            const { data } = await api.get(`/bookings/availability/${dateStr}`);
            return data;
        },
        refetchInterval: 30000,
    });

    const handleSeatClick = (seatNumber, isFloater) => {
        if (!interactive) return;
        setSelectedSeat({ seatNumber, isFloater, date: dateStr });
        setModalOpen(true);
    };

    if (isLoading) {
        return (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                {Array.from({ length: 60 }).map((_, i) => (
                    <Skeleton key={i} variant="rounded" width={52} height={52} sx={{ borderRadius: 1.5 }} />
                ))}
            </Box>
        );
    }

    const bookedSeats = data?.bookedSeats || [];
    const userId = highlightUserId || user?._id;

    const getSeatStatus = (seatNum) => {
        const isFloater = seatNum > 50;
        const booking = bookedSeats.find(b => b.seatNumber === seatNum);

        if (booking) {
            const isYours = booking.userId?._id === userId || booking.userId === userId;
            if (isYours) return isFloater ? 'your-floater' : 'yours';
            return isFloater ? 'floater-occupied' : 'occupied';
        }
        return isFloater ? 'floater-available' : 'available';
    };

    const assignedSeats = Array.from({ length: 50 }, (_, i) => i + 1);
    const floaterSeats = Array.from({ length: 10 }, (_, i) => i + 51);

    const legend = [
        { color: '#00C8FF', border: '2px solid #00C8FF', label: 'Your Seat' },
        { color: '#1E293B', border: '1px solid #334155', label: 'Available' },
        { color: '#1F2937', border: '1px solid rgba(255,255,255,0.08)', label: 'Occupied' },
        { color: '#1E1A2E', border: '1px dashed #7C3AED', label: 'Floater' },
    ];

    return (
        <Box>
            <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
                {legend.map(l => (
                    <Box key={l.label} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Box sx={{ width: 16, height: 16, borderRadius: 0.5, bgcolor: l.color, border: l.border }} />
                        <Typography variant="caption" color="text.secondary">{l.label}</Typography>
                    </Box>
                ))}
            </Box>

            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, justifyContent: { xs: 'center', md: 'flex-start' } }}>
                {assignedSeats.map(num => {
                    const status = getSeatStatus(num);
                    const booking = bookedSeats.find(b => b.seatNumber === num);
                    return (
                        <SeatCell
                            key={num}
                            seatNumber={num}
                            status={status}
                            occupant={booking?.userId}
                            isFloater={false}
                            onClick={() => handleSeatClick(num, false)}
                        />
                    );
                })}
            </Box>

            <FloaterZone>
                {floaterSeats.map(num => {
                    const status = getSeatStatus(num);
                    const booking = bookedSeats.find(b => b.seatNumber === num);
                    return (
                        <SeatCell
                            key={num}
                            seatNumber={num}
                            status={status}
                            occupant={booking?.userId}
                            isFloater={true}
                            onClick={() => handleSeatClick(num, true)}
                        />
                    );
                })}
            </FloaterZone>

            <BookingModal
                open={modalOpen}
                onClose={() => { setModalOpen(false); setSelectedSeat(null); }}
                seatInfo={selectedSeat}
                eligibility={data?.eligibility}
            />
        </Box>
    );
}

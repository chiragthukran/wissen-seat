import { useEffect, useCallback } from 'react';
import { useSocketContext } from '../context/SocketContext';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

export default function useSocket() {
    const { socket, connected } = useSocketContext();
    const queryClient = useQueryClient();

    const onSeatBooked = useCallback((data) => {
        queryClient.invalidateQueries({ queryKey: ['availability'] });
        queryClient.invalidateQueries({ queryKey: ['seat-map'] });
        queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
        toast(`💺 Seat ${data.seatNumber} was just booked`, { icon: '📌' });
    }, [queryClient]);

    const onSeatReleased = useCallback((data) => {
        queryClient.invalidateQueries({ queryKey: ['availability'] });
        queryClient.invalidateQueries({ queryKey: ['seat-map'] });
        queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
        toast(`🔓 Seat ${data.seatNumber} was released — ${data.newFloaterCount} floaters available`, { icon: '✅' });
    }, [queryClient]);

    const onFloaterUpdated = useCallback((data) => {
        queryClient.invalidateQueries({ queryKey: ['availability'] });
        queryClient.invalidateQueries({ queryKey: ['floater-pool'] });
    }, [queryClient]);

    useEffect(() => {
        if (!socket) return;

        socket.on('seat-booked', onSeatBooked);
        socket.on('seat-released', onSeatReleased);
        socket.on('floater-count-updated', onFloaterUpdated);

        return () => {
            socket.off('seat-booked', onSeatBooked);
            socket.off('seat-released', onSeatReleased);
            socket.off('floater-count-updated', onFloaterUpdated);
        };
    }, [socket, onSeatBooked, onSeatReleased, onFloaterUpdated]);

    return { connected };
}

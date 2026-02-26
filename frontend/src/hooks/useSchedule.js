import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';

export default function useSchedule() {
    const myWeek = useQuery({
        queryKey: ['my-week'],
        queryFn: async () => {
            const { data } = await api.get('/schedule/my-week');
            return data;
        },
        staleTime: 5 * 60 * 1000,
    });

    const weekType = useQuery({
        queryKey: ['week-type'],
        queryFn: async () => {
            const { data } = await api.get('/schedule/week-type');
            return data;
        },
        staleTime: 60 * 60 * 1000,
    });

    return { myWeek, weekType };
}

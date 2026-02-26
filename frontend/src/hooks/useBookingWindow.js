import { useState, useEffect, useCallback } from 'react';

export default function useBookingWindow() {
    const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });
    const [isOpen, setIsOpen] = useState(false);

    const calculate = useCallback(() => {
        const now = new Date();
        const target = new Date();
        target.setHours(15, 0, 0, 0);

        if (now >= target) {
            setIsOpen(true);
            setTimeLeft({ hours: 0, minutes: 0, seconds: 0 });
        } else {
            setIsOpen(false);
            const diff = target.getTime() - now.getTime();
            setTimeLeft({
                hours: Math.floor(diff / (1000 * 60 * 60)),
                minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
                seconds: Math.floor((diff % (1000 * 60)) / 1000),
            });
        }
    }, []);

    useEffect(() => {
        calculate();
        const interval = setInterval(calculate, 1000);
        return () => clearInterval(interval);
    }, [calculate]);

    return { timeLeft, isOpen };
}

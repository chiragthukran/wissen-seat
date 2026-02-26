import { useState, useEffect } from 'react';
import { Typography, Box } from '@mui/material';

export default function CountdownTimer({ targetTime, onComplete, sx = {} }) {
    const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });
    const [expired, setExpired] = useState(false);

    useEffect(() => {
        const calc = () => {
            const now = new Date();
            const target = new Date(targetTime);
            const diff = target.getTime() - now.getTime();
            if (diff <= 0) {
                setExpired(true);
                setTimeLeft({ hours: 0, minutes: 0, seconds: 0 });
                onComplete?.();
                return;
            }
            setTimeLeft({
                hours: Math.floor(diff / (1000 * 60 * 60)),
                minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
                seconds: Math.floor((diff % (1000 * 60)) / 1000),
            });
        };
        calc();
        const interval = setInterval(calc, 1000);
        return () => clearInterval(interval);
    }, [targetTime, onComplete]);

    if (expired) return null;

    const totalMinutes = timeLeft.hours * 60 + timeLeft.minutes;
    const color = totalMinutes < 60 ? '#EF4444' : totalMinutes < 180 ? '#F59E0B' : '#10B981';

    const pad = (n) => String(n).padStart(2, '0');

    return (
        <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center', ...sx }}>
            {[
                { value: pad(timeLeft.hours), label: 'h' },
                { value: pad(timeLeft.minutes), label: 'm' },
                { value: pad(timeLeft.seconds), label: 's' },
            ].map((item, i) => (
                <Box key={i} sx={{ display: 'flex', alignItems: 'baseline' }}>
                    <Typography
                        variant="h5"
                        sx={{
                            fontFamily: '"DM Sans", monospace',
                            fontWeight: 700,
                            color,
                            lineHeight: 1,
                        }}
                    >
                        {item.value}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', ml: 0.2 }}>
                        {item.label}
                    </Typography>
                    {i < 2 && (
                        <Typography variant="h6" sx={{ color, mx: 0.3, fontWeight: 300 }}>:</Typography>
                    )}
                </Box>
            ))}
        </Box>
    );
}

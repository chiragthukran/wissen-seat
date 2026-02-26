import { useState, useEffect, useRef } from 'react';
import { Typography } from '@mui/material';

export default function AnimatedCounter({ value, duration = 800, prefix = '', suffix = '', ...props }) {
    const [display, setDisplay] = useState(0);
    const prevValue = useRef(0);

    useEffect(() => {
        const start = prevValue.current;
        const end = typeof value === 'number' ? value : 0;
        const startTime = performance.now();

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(start + (end - start) * eased);
            setDisplay(current);

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                prevValue.current = end;
            }
        };

        requestAnimationFrame(animate);
    }, [value, duration]);

    return (
        <Typography {...props}>
            {prefix}{display}{suffix}
        </Typography>
    );
}

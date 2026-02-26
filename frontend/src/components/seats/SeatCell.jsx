import { Box, Tooltip, Typography, Avatar } from '@mui/material';
import { motion } from 'framer-motion';

const statusStyles = {
    available: {
        border: '1px solid #334155',
        bg: '#1E293B',
        hoverBorder: '#00C8FF',
        cursor: 'pointer',
    },
    occupied: {
        border: '1px solid rgba(255,255,255,0.08)',
        bg: '#1F2937',
        hoverBorder: 'rgba(255,255,255,0.15)',
        cursor: 'default',
    },
    yours: {
        border: '2px solid #00C8FF',
        bg: 'linear-gradient(135deg, rgba(0,200,255,0.12), rgba(0,102,255,0.12))',
        hoverBorder: '#00C8FF',
        cursor: 'pointer',
        boxShadow: '0 0 20px rgba(0,200,255,0.2)',
    },
    'floater-available': {
        border: '1px dashed #7C3AED',
        bg: '#1E1A2E',
        hoverBorder: '#A78BFA',
        cursor: 'pointer',
    },
    'floater-occupied': {
        border: '1px solid rgba(124,58,237,0.3)',
        bg: '#1E1A2E',
        hoverBorder: '#7C3AED',
        cursor: 'default',
    },
    'your-floater': {
        border: '2px solid #7C3AED',
        bg: 'linear-gradient(135deg, rgba(124,58,237,0.12), rgba(91,33,182,0.12))',
        hoverBorder: '#A78BFA',
        cursor: 'pointer',
        boxShadow: '0 0 20px rgba(124,58,237,0.2)',
    },
};

export default function SeatCell({ seatNumber, status, occupant, isFloater, onClick }) {
    const style = statusStyles[status] || statusStyles.available;
    const initials = occupant?.name?.split(' ').map(n => n[0]).join('').slice(0, 2) || '';

    const tooltipText = occupant
        ? `Seat ${seatNumber} — ${occupant.name} | Squad ${occupant.squad} | Batch ${occupant.batch}`
        : isFloater
            ? `Seat ${seatNumber} — Floater ${status === 'floater-available' ? 'Available' : ''}`
            : `Seat ${seatNumber} — Available`;

    return (
        <Tooltip title={tooltipText} arrow placement="top">
            <motion.div
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.95 }}
                style={{ cursor: style.cursor }}
            >
                <Box
                    onClick={status.includes('available') || status === 'yours' || status === 'your-floater' ? onClick : undefined}
                    sx={{
                        width: { xs: 36, sm: 44, md: 52 },
                        height: { xs: 36, sm: 44, md: 52 },
                        borderRadius: 1.5,
                        border: style.border,
                        background: style.bg,
                        boxShadow: style.boxShadow || 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.2s ease',
                        position: 'relative',
                        '&:hover': {
                            borderColor: style.hoverBorder,
                            boxShadow: `0 0 12px ${style.hoverBorder}33`,
                        },
                    }}
                >
                    {(status === 'occupied' || status === 'floater-occupied') && initials ? (
                        <Avatar
                            sx={{
                                width: { xs: 24, md: 32 },
                                height: { xs: 24, md: 32 },
                                fontSize: { xs: 9, md: 11 },
                                fontWeight: 700,
                                bgcolor: status === 'floater-occupied' ? '#5B21B6' : '#334155',
                            }}
                        >
                            {initials}
                        </Avatar>
                    ) : (
                        <Typography
                            variant="caption"
                            sx={{
                                fontWeight: 600,
                                fontSize: { xs: 9, md: 11 },
                                color: status.includes('available') ? 'text.secondary' : '#00C8FF',
                            }}
                        >
                            {seatNumber}
                        </Typography>
                    )}
                </Box>
            </motion.div>
        </Tooltip>
    );
}

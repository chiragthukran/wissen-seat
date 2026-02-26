import { Box, Typography, CircularProgress } from '@mui/material';
import { motion } from 'framer-motion';

export default function LoadingScreen() {
    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '100vh',
                background: '#080C18',
                gap: 3,
            }}
        >
            <motion.div
                animate={{ scale: [1, 1.1, 1], opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 2, repeat: Infinity }}
            >
                <Typography
                    variant="h3"
                    sx={{
                        fontWeight: 800,
                        background: 'linear-gradient(135deg, #00C8FF 0%, #7C3AED 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                    }}
                >
                    WissenSeat
                </Typography>
            </motion.div>
            <CircularProgress size={32} sx={{ color: '#00C8FF' }} />
            <Typography variant="body2" color="text.secondary">
                Loading your workspace...
            </Typography>
        </Box>
    );
}

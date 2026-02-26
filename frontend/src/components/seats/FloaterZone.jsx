import { Box, Typography } from '@mui/material';

export default function FloaterZone({ children }) {
    return (
        <Box
            sx={{
                position: 'relative',
                border: '2px dashed rgba(124,58,237,0.4)',
                borderRadius: 2,
                p: 1.5,
                mt: 2,
            }}
        >
            <Typography
                variant="caption"
                sx={{
                    position: 'absolute',
                    top: -10,
                    left: 12,
                    bgcolor: '#0F1629',
                    px: 1,
                    color: '#A78BFA',
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    fontSize: 10,
                }}
            >
                FLEX ZONE
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, justifyContent: 'center' }}>
                {children}
            </Box>
        </Box>
    );
}

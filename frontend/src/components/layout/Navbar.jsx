import { useState } from 'react';
import {
    AppBar, Toolbar, Typography, IconButton, Box, Avatar, Menu, MenuItem,
    Switch, Tooltip, Chip
} from '@mui/material';
import {
    DarkMode, LightMode, Logout, Person, FiberManualRecord
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { useSocketContext } from '../../context/SocketContext';
import { motion } from 'framer-motion';

export default function Navbar({ darkMode, onToggleTheme }) {
    const { user, logout } = useAuth();
    const { connected } = useSocketContext();
    const [anchorEl, setAnchorEl] = useState(null);

    return (
        <AppBar
            position="fixed"
            sx={{
                background: 'linear-gradient(135deg, rgba(15,22,41,0.95) 0%, rgba(8,12,24,0.98) 100%)',
                backdropFilter: 'blur(20px)',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
                boxShadow: '0 4px 30px rgba(0,0,0,0.3)',
                zIndex: (theme) => theme.zIndex.drawer + 1,
            }}
        >
            <Toolbar sx={{ justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <Typography
                            variant="h5"
                            sx={{
                                fontWeight: 800,
                                background: 'linear-gradient(135deg, #00C8FF 0%, #7C3AED 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                letterSpacing: '-0.02em',
                            }}
                        >
                            WissenSeat
                        </Typography>
                    </motion.div>
                    <Chip
                        size="small"
                        icon={<FiberManualRecord sx={{ fontSize: 8, color: connected ? '#10B981' : '#EF4444' }} />}
                        label={connected ? 'Live' : 'Offline'}
                        sx={{
                            height: 24,
                            bgcolor: connected ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                            color: connected ? '#10B981' : '#EF4444',
                            border: `1px solid ${connected ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
                            animation: connected ? 'pulse 2s infinite' : 'none',
                            '@keyframes pulse': {
                                '0%, 100%': { opacity: 1 },
                                '50%': { opacity: 0.7 },
                            },
                        }}
                    />
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Tooltip title={darkMode ? 'Light Mode' : 'Dark Mode'}>
                        <IconButton onClick={onToggleTheme} sx={{ color: 'text.secondary' }}>
                            {darkMode ? <LightMode /> : <DarkMode />}
                        </IconButton>
                    </Tooltip>

                    <Tooltip title="Profile">
                        <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
                            <Avatar
                                sx={{
                                    width: 36, height: 36,
                                    background: 'linear-gradient(135deg, #00C8FF, #7C3AED)',
                                    fontSize: 14, fontWeight: 700,
                                }}
                            >
                                {user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                            </Avatar>
                        </IconButton>
                    </Tooltip>

                    <Menu
                        anchorEl={anchorEl}
                        open={Boolean(anchorEl)}
                        onClose={() => setAnchorEl(null)}
                        PaperProps={{
                            sx: {
                                bgcolor: '#0F1629',
                                border: '1px solid rgba(255,255,255,0.08)',
                                mt: 1,
                            },
                        }}
                    >
                        <MenuItem disabled>
                            <Box>
                                <Typography variant="body2" fontWeight={600}>{user?.name}</Typography>
                                <Typography variant="caption" color="text.secondary">
                                    Squad {user?.squad} • Batch {user?.batch}
                                </Typography>
                            </Box>
                        </MenuItem>
                        <MenuItem onClick={() => { setAnchorEl(null); logout(); }}>
                            <Logout fontSize="small" sx={{ mr: 1 }} /> Logout
                        </MenuItem>
                    </Menu>
                </Box>
            </Toolbar>
        </AppBar>
    );
}

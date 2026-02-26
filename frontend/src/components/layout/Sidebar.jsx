import { useLocation, useNavigate } from 'react-router-dom';
import {
    Drawer, List, ListItemButton, ListItemIcon, ListItemText, Toolbar,
    Box, Typography, Divider, useMediaQuery, BottomNavigation, BottomNavigationAction, Paper
} from '@mui/material';
import {
    Dashboard, EventNote, CalendarMonth, Map, AdminPanelSettings,
    People, BeachAccess, Assessment
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';

const DRAWER_WIDTH = 260;

const employeeNav = [
    { label: 'Dashboard', icon: <Dashboard />, path: '/dashboard' },
    { label: 'My Bookings', icon: <EventNote />, path: '/my-bookings' },
    { label: 'Schedule', icon: <CalendarMonth />, path: '/schedule' },
    { label: 'Seat Map', icon: <Map />, path: '/seat-map' },
];

const adminNav = [
    { label: 'Admin Panel', icon: <AdminPanelSettings />, path: '/admin' },
    { label: 'Users', icon: <People />, path: '/admin/users' },
    { label: 'Holidays', icon: <BeachAccess />, path: '/admin/holidays' },
    { label: 'Reports', icon: <Assessment />, path: '/admin/reports' },
];

export default function Sidebar() {
    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useAuth();
    const isMobile = useMediaQuery('(max-width:768px)');

    const isAdmin = user?.role === 'admin';

    if (isMobile) {
        return (
            <Paper
                sx={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 1200 }}
                elevation={8}
            >
                <BottomNavigation
                    value={employeeNav.findIndex(n => location.pathname === n.path)}
                    onChange={(_, idx) => navigate(employeeNav[idx].path)}
                    sx={{ bgcolor: '#0A0F1E', borderTop: '1px solid rgba(255,255,255,0.06)' }}
                >
                    {employeeNav.map(item => (
                        <BottomNavigationAction
                            key={item.path}
                            label={item.label}
                            icon={item.icon}
                            sx={{ color: 'text.secondary', '&.Mui-selected': { color: '#00C8FF' } }}
                        />
                    ))}
                </BottomNavigation>
            </Paper>
        );
    }

    return (
        <Drawer
            variant="permanent"
            sx={{
                width: DRAWER_WIDTH,
                flexShrink: 0,
                '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
            }}
        >
            <Toolbar />
            <Box sx={{ overflow: 'auto', py: 2, px: 1 }}>
                <List>
                    {employeeNav.map((item, i) => {
                        const active = location.pathname === item.path;
                        return (
                            <motion.div key={item.path} whileHover={{ x: 4 }} whileTap={{ scale: 0.98 }}>
                                <ListItemButton
                                    onClick={() => navigate(item.path)}
                                    sx={{
                                        borderRadius: 2,
                                        mb: 0.5,
                                        bgcolor: active ? 'rgba(0,200,255,0.08)' : 'transparent',
                                        borderLeft: active ? '3px solid #00C8FF' : '3px solid transparent',
                                        '&:hover': { bgcolor: 'rgba(0,200,255,0.04)' },
                                    }}
                                >
                                    <ListItemIcon sx={{ color: active ? '#00C8FF' : 'text.secondary', minWidth: 40 }}>
                                        {item.icon}
                                    </ListItemIcon>
                                    <ListItemText
                                        primary={item.label}
                                        primaryTypographyProps={{
                                            fontWeight: active ? 600 : 400,
                                            color: active ? '#00C8FF' : 'text.secondary',
                                            fontSize: 14,
                                        }}
                                    />
                                </ListItemButton>
                            </motion.div>
                        );
                    })}
                </List>

                {isAdmin && (
                    <>
                        <Divider sx={{ my: 2 }} />
                        <Typography variant="overline" sx={{ px: 2, color: 'text.secondary', fontSize: 11 }}>
                            👑 Admin
                        </Typography>
                        <List>
                            {adminNav.map(item => {
                                const active = location.pathname === item.path;
                                return (
                                    <motion.div key={item.path} whileHover={{ x: 4 }} whileTap={{ scale: 0.98 }}>
                                        <ListItemButton
                                            onClick={() => navigate(item.path)}
                                            sx={{
                                                borderRadius: 2,
                                                mb: 0.5,
                                                bgcolor: active ? 'rgba(124,58,237,0.08)' : 'transparent',
                                                borderLeft: active ? '3px solid #7C3AED' : '3px solid transparent',
                                                '&:hover': { bgcolor: 'rgba(124,58,237,0.04)' },
                                            }}
                                        >
                                            <ListItemIcon sx={{ color: active ? '#7C3AED' : 'text.secondary', minWidth: 40 }}>
                                                {item.icon}
                                            </ListItemIcon>
                                            <ListItemText
                                                primary={item.label}
                                                primaryTypographyProps={{
                                                    fontWeight: active ? 600 : 400,
                                                    color: active ? '#A78BFA' : 'text.secondary',
                                                    fontSize: 14,
                                                }}
                                            />
                                        </ListItemButton>
                                    </motion.div>
                                );
                            })}
                        </List>
                    </>
                )}

                <Box sx={{ mt: 'auto', p: 2, position: 'absolute', bottom: 0, width: '100%' }}>
                    <Box sx={{
                        p: 1.5, borderRadius: 2,
                        background: 'linear-gradient(135deg, rgba(0,200,255,0.05), rgba(124,58,237,0.05))',
                        border: '1px solid rgba(255,255,255,0.06)',
                    }}>
                        <Typography variant="caption" color="text.secondary" display="block">
                            {user?.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: 11 }}>
                            {user?.employeeId} • Squad {user?.squad}
                        </Typography>
                    </Box>
                </Box>
            </Box>
        </Drawer>
    );
}

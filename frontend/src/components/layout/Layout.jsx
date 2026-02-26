import { Box, Toolbar, useMediaQuery } from '@mui/material';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import useSocket from '../../hooks/useSocket';

export default function Layout({ darkMode, onToggleTheme }) {
    const isMobile = useMediaQuery('(max-width:768px)');
    useSocket(); // Initialize socket listeners globally

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh' }}>
            <Navbar darkMode={darkMode} onToggleTheme={onToggleTheme} />
            <Sidebar />
            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    p: { xs: 2, md: 3 },
                    ml: { xs: 0, md: '260px' },
                    mb: { xs: '56px', md: 0 },
                    width: { xs: '100%', md: `calc(100% - 260px)` },
                }}
            >
                <Toolbar />
                <Outlet />
            </Box>
        </Box>
    );
}

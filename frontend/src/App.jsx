import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { wissenTheme, lightTheme } from './theme/theme';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import LoadingScreen from './components/common/LoadingScreen';
import Layout from './components/layout/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import MyBookings from './pages/MyBookings';
import Schedule from './pages/Schedule';
import SeatMap from './pages/SeatMap';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminHolidays from './pages/admin/AdminHolidays';
import AdminReports from './pages/admin/AdminReports';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 1,
            refetchOnWindowFocus: false,
            staleTime: 30 * 1000,
        },
    },
});

// Error Boundary to catch React render errors
class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }
    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }
    componentDidCatch(error, errorInfo) {
        console.error('React Error Boundary caught:', error, errorInfo);
    }
    render() {
        if (this.state.hasError) {
            return (
                <div style={{
                    minHeight: '100vh', display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center', background: '#080C18',
                    color: '#F1F5F9', fontFamily: 'sans-serif', padding: 40
                }}>
                    <h1 style={{ color: '#EF4444' }}>Something went wrong</h1>
                    <pre style={{
                        background: '#1E293B', padding: 20, borderRadius: 12,
                        maxWidth: 600, overflow: 'auto', fontSize: 13, color: '#FCA5A5'
                    }}>
                        {this.state.error?.message || 'Unknown error'}
                    </pre>
                    <button
                        onClick={() => { this.setState({ hasError: false, error: null }); window.location.href = '/'; }}
                        style={{
                            marginTop: 20, padding: '10px 24px', borderRadius: 12, border: 'none',
                            background: 'linear-gradient(135deg, #00C8FF, #0066FF)', color: '#000',
                            cursor: 'pointer', fontWeight: 600, fontSize: 14
                        }}
                    >
                        Reload App
                    </button>
                </div>
            );
        }
        return this.props.children;
    }
}

function ProtectedRoute({ children }) {
    const { user, loading } = useAuth();
    if (loading) return <LoadingScreen />;
    if (!user) return <Navigate to="/login" replace />;
    return children;
}

function AdminRoute({ children }) {
    const { user, loading } = useAuth();
    if (loading) return <LoadingScreen />;
    if (!user) return <Navigate to="/login" replace />;
    if (user.role !== 'admin') return <Navigate to="/dashboard" replace />;
    return children;
}

function AppRoutes({ darkMode, onToggleTheme }) {
    const { user, loading } = useAuth();

    if (loading) return <LoadingScreen />;

    return (
        <Routes>
            <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />
            <Route
                element={
                    <ProtectedRoute>
                        <SocketProvider>
                            <Layout darkMode={darkMode} onToggleTheme={onToggleTheme} />
                        </SocketProvider>
                    </ProtectedRoute>
                }
            >
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/my-bookings" element={<MyBookings />} />
                <Route path="/schedule" element={<Schedule />} />
                <Route path="/seat-map" element={<SeatMap />} />
                <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
                <Route path="/admin/users" element={<AdminRoute><AdminUsers /></AdminRoute>} />
                <Route path="/admin/holidays" element={<AdminRoute><AdminHolidays /></AdminRoute>} />
                <Route path="/admin/reports" element={<AdminRoute><AdminReports /></AdminRoute>} />
            </Route>
            <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
        </Routes>
    );
}

export default function App() {
    const [darkMode, setDarkMode] = useState(true);

    return (
        <ErrorBoundary>
            <QueryClientProvider client={queryClient}>
                <ThemeProvider theme={darkMode ? wissenTheme : lightTheme}>
                    <CssBaseline />
                    <AuthProvider>
                        <BrowserRouter>
                            <AppRoutes darkMode={darkMode} onToggleTheme={() => setDarkMode(!darkMode)} />
                        </BrowserRouter>
                    </AuthProvider>
                    <Toaster
                        position="top-right"
                        toastOptions={{
                            duration: 4000,
                            style: {
                                background: '#0F1629',
                                color: '#F1F5F9',
                                border: '1px solid rgba(255,255,255,0.08)',
                                borderRadius: 12,
                            },
                        }}
                    />
                </ThemeProvider>
            </QueryClientProvider>
        </ErrorBoundary>
    );
}

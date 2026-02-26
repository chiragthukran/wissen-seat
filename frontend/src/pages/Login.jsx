import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box, Card, CardContent, TextField, Button, Typography, InputAdornment,
    IconButton, CircularProgress
} from '@mui/material';
import { Visibility, VisibilityOff, Email, Lock } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email || !password) {
            toast.error('Please fill in all fields');
            return;
        }
        setLoading(true);
        try {
            await login(email, password);
            toast.success('Welcome to WissenSeat! 🎉');
            navigate('/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                overflow: 'hidden',
                background: '#080C18',
            }}
        >
            {/* Animated gradient mesh background */}
            <Box
                sx={{
                    position: 'absolute',
                    inset: 0,
                    background: `
            radial-gradient(ellipse at 20% 50%, rgba(0,200,255,0.12) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 50%, rgba(124,58,237,0.12) 0%, transparent 50%),
            radial-gradient(ellipse at 50% 80%, rgba(16,185,129,0.08) 0%, transparent 50%)
          `,
                    animation: 'meshShift 10s ease-in-out infinite',
                    '@keyframes meshShift': {
                        '0%, 100%': { transform: 'scale(1) rotate(0deg)' },
                        '33%': { transform: 'scale(1.05) rotate(1deg)' },
                        '66%': { transform: 'scale(0.95) rotate(-1deg)' },
                    },
                }}
            />

            {/* Floating particles */}
            {[...Array(6)].map((_, i) => (
                <Box
                    key={i}
                    sx={{
                        position: 'absolute',
                        width: 4 + i * 2,
                        height: 4 + i * 2,
                        borderRadius: '50%',
                        background: i % 2 === 0 ? '#00C8FF' : '#7C3AED',
                        opacity: 0.3,
                        animation: `float${i} ${8 + i * 2}s ease-in-out infinite`,
                        left: `${15 + i * 15}%`,
                        top: `${20 + i * 10}%`,
                        [`@keyframes float${i}`]: {
                            '0%, 100%': { transform: 'translateY(0px) translateX(0px)' },
                            '25%': { transform: `translateY(-${20 + i * 10}px) translateX(${10 + i * 5}px)` },
                            '50%': { transform: `translateY(-${10 + i * 5}px) translateX(-${15 + i * 3}px)` },
                            '75%': { transform: `translateY(${15 + i * 8}px) translateX(${5 + i * 4}px)` },
                        },
                    }}
                />
            ))}

            <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
            >
                <Card
                    sx={{
                        width: { xs: 360, sm: 420 },
                        background: 'rgba(15,22,41,0.8)',
                        backdropFilter: 'blur(40px)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: 4,
                        position: 'relative',
                        overflow: 'visible',
                    }}
                >
                    <CardContent sx={{ p: 4 }}>
                        {/* Logo */}
                        <Box sx={{ textAlign: 'center', mb: 4 }}>
                            <motion.div
                                animate={{ filter: ['drop-shadow(0 0 8px rgba(0,200,255,0.3))', 'drop-shadow(0 0 16px rgba(0,200,255,0.5))', 'drop-shadow(0 0 8px rgba(0,200,255,0.3))'] }}
                                transition={{ duration: 3, repeat: Infinity }}
                            >
                                <Typography
                                    variant="h3"
                                    sx={{
                                        fontWeight: 800,
                                        background: 'linear-gradient(135deg, #00C8FF 0%, #7C3AED 50%, #00C8FF 100%)',
                                        backgroundSize: '200% auto',
                                        animation: 'gradient 3s linear infinite',
                                        WebkitBackgroundClip: 'text',
                                        WebkitTextFillColor: 'transparent',
                                        '@keyframes gradient': {
                                            '0%': { backgroundPosition: '0% center' },
                                            '100%': { backgroundPosition: '200% center' },
                                        },
                                    }}
                                >
                                    WissenSeat
                                </Typography>
                            </motion.div>
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1, fontFamily: '"DM Sans"' }}>
                                by Wissen Technologies
                            </Typography>
                            <Typography
                                variant="caption"
                                sx={{
                                    display: 'block',
                                    mt: 1,
                                    color: '#00C8FF',
                                    letterSpacing: '0.05em',
                                    fontStyle: 'italic',
                                }}
                            >
                                "Every seat. Every day. Fully utilized."
                            </Typography>
                        </Box>

                        {/* Form */}
                        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                            <TextField
                                fullWidth
                                label="Email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Email sx={{ color: 'text.secondary', fontSize: 20 }} />
                                        </InputAdornment>
                                    ),
                                }}
                            />
                            <TextField
                                fullWidth
                                label="Password"
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Lock sx={{ color: 'text.secondary', fontSize: 20 }} />
                                        </InputAdornment>
                                    ),
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton onClick={() => setShowPassword(!showPassword)} size="small">
                                                {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                            />

                            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                                <Button
                                    type="submit"
                                    fullWidth
                                    variant="contained"
                                    size="large"
                                    disabled={loading}
                                    sx={{
                                        py: 1.5,
                                        fontSize: 16,
                                        background: 'linear-gradient(135deg, #00C8FF 0%, #0066FF 100%)',
                                        '&:disabled': { background: 'rgba(0,200,255,0.3)' },
                                    }}
                                >
                                    {loading ? <CircularProgress size={24} sx={{ color: '#fff' }} /> : 'Sign In'}
                                </Button>
                            </motion.div>
                        </Box>

                        {/* Demo credentials */}
                        <Box sx={{
                            mt: 3, p: 2, borderRadius: 2,
                            bgcolor: 'rgba(0,200,255,0.04)',
                            border: '1px solid rgba(0,200,255,0.1)',
                        }}>
                            <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5, fontWeight: 600 }}>
                                Demo Credentials
                            </Typography>
                            <Typography variant="caption" color="text.secondary" component="div" sx={{ fontFamily: '"DM Sans"', lineHeight: 1.8 }}>
                                Admin: admin@wissen.com / Admin@123<br />
                                Employee: wis001@wissen.com / Password@123
                            </Typography>
                        </Box>
                    </CardContent>
                </Card>
            </motion.div>
        </Box>
    );
}

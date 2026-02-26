import { createTheme } from '@mui/material/styles';

const themeConfig = {
    palette: {
        mode: 'dark',
        primary: {
            main: '#00C8FF',
            light: '#5DE0FF',
            dark: '#0099CC',
            contrastText: '#000',
        },
        secondary: {
            main: '#7C3AED',
            light: '#A78BFA',
            dark: '#5B21B6',
        },
        success: { main: '#10B981', light: '#34D399' },
        warning: { main: '#F59E0B', light: '#FCD34D' },
        error: { main: '#EF4444', light: '#FCA5A5' },
        info: { main: '#3B82F6' },
        background: {
            default: '#080C18',
            paper: '#0F1629',
        },
        text: {
            primary: '#F1F5F9',
            secondary: '#94A3B8',
        },
        divider: 'rgba(255,255,255,0.08)',
    },
    typography: {
        fontFamily: '"Syne", "DM Sans", sans-serif',
        h1: { fontWeight: 800, letterSpacing: '-0.03em' },
        h2: { fontWeight: 800, letterSpacing: '-0.02em' },
        h3: { fontWeight: 700, letterSpacing: '-0.02em' },
        h4: { fontWeight: 700 },
        h5: { fontWeight: 600 },
        h6: { fontWeight: 600 },
        button: { fontWeight: 600, textTransform: 'none', letterSpacing: '0.01em' },
    },
    shape: { borderRadius: 16 },
    components: {
        MuiCssBaseline: {
            styleOverrides: `
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #0F1629; }
        ::-webkit-scrollbar-thumb { background: #334155; border-radius: 3px; }
        body { background: #080C18; }
      `,
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 12,
                    padding: '10px 24px',
                    fontFamily: '"Syne", sans-serif',
                    fontWeight: 600,
                },
                containedPrimary: {
                    background: 'linear-gradient(135deg, #00C8FF 0%, #0066FF 100%)',
                    boxShadow: '0 4px 20px rgba(0,200,255,0.3)',
                    '&:hover': { boxShadow: '0 6px 28px rgba(0,200,255,0.5)' },
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    backgroundImage: 'none',
                },
            },
        },
        MuiChip: {
            styleOverrides: {
                root: { borderRadius: 8, fontWeight: 600 },
            },
        },
        MuiTextField: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        borderRadius: 12,
                        '& fieldset': { borderColor: 'rgba(255,255,255,0.12)' },
                        '&:hover fieldset': { borderColor: 'rgba(0,200,255,0.4)' },
                        '&.Mui-focused fieldset': { borderColor: '#00C8FF' },
                    },
                },
            },
        },
        MuiDrawer: {
            styleOverrides: {
                paper: {
                    background: '#0A0F1E',
                    borderRight: '1px solid rgba(255,255,255,0.06)',
                },
            },
        },
    },
};

export const wissenTheme = createTheme(themeConfig);

export const lightTheme = createTheme({
    ...themeConfig,
    palette: {
        ...themeConfig.palette,
        mode: 'light',
        background: {
            default: '#F8FAFC',
            paper: '#FFFFFF',
        },
        text: {
            primary: '#0F172A',
            secondary: '#475569',
        },
        divider: 'rgba(0,0,0,0.08)',
    },
});

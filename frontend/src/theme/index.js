// ============================================================
// MUI Theme — Custom dark/light theme with vibrant accent colors
// for the Performa platform. Uses Inter font for modern feel.
// ============================================================
import { createTheme, alpha } from '@mui/material/styles';

const PRIMARY = '#6366F1';    // Indigo
const SECONDARY = '#22D3EE';  // Cyan
const SUCCESS = '#10B981';    // Emerald
const WARNING = '#F59E0B';    // Amber
const ERROR = '#EF4444';      // Red
const INFO = '#3B82F6';       // Blue

export const getTheme = (mode) => {
  const isDark = mode === 'dark';

  const BG_DEFAULT = isDark ? '#0B0F19' : '#F8FAFC';
  const BG_PAPER = isDark ? '#111827' : '#FFFFFF';
  const TEXT_PRIMARY = isDark ? '#F1F5F9' : '#0F172A';
  const TEXT_SECONDARY = isDark ? '#94A3B8' : '#64748B';
  const DIVIDER = isDark ? alpha('#94A3B8', 0.12) : alpha('#0F172A', 0.08);

  return createTheme({
    palette: {
      mode,
      primary: { main: PRIMARY, light: '#818CF8', dark: '#4F46E5', contrastText: '#FFFFFF' },
      secondary: { main: SECONDARY, light: '#67E8F9', dark: '#06B6D4', contrastText: isDark ? '#0F172A' : '#FFFFFF' },
      success: { main: SUCCESS, light: '#34D399', dark: '#059669' },
      warning: { main: WARNING, light: '#FBBF24', dark: '#D97706' },
      error: { main: ERROR, light: '#F87171', dark: '#DC2626' },
      info: { main: INFO, light: '#60A5FA', dark: '#2563EB' },
      background: { default: BG_DEFAULT, paper: BG_PAPER },
      text: { primary: TEXT_PRIMARY, secondary: TEXT_SECONDARY },
      divider: DIVIDER,
    },
    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      h1: { fontWeight: 800, fontSize: '2.5rem', lineHeight: 1.2, letterSpacing: '-0.02em' },
      h2: { fontWeight: 700, fontSize: '2rem', lineHeight: 1.3, letterSpacing: '-0.01em' },
      h3: { fontWeight: 700, fontSize: '1.5rem', lineHeight: 1.4 },
      h4: { fontWeight: 600, fontSize: '1.25rem', lineHeight: 1.4 },
      h5: { fontWeight: 600, fontSize: '1.1rem', lineHeight: 1.5 },
      h6: { fontWeight: 600, fontSize: '1rem', lineHeight: 1.5 },
      body1: { fontSize: '0.95rem', lineHeight: 1.6 },
      body2: { fontSize: '0.875rem', lineHeight: 1.6 },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    shape: { borderRadius: 12 },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            scrollbarColor: `${alpha(TEXT_SECONDARY, 0.3)} transparent`,
            backgroundColor: BG_DEFAULT,
            transition: 'background-color 0.3s ease',
            '&::-webkit-scrollbar': { width: 8 },
            '&::-webkit-scrollbar-track': { background: 'transparent' },
            '&::-webkit-scrollbar-thumb': { background: alpha(TEXT_SECONDARY, 0.3), borderRadius: 4 },
            '&::-webkit-scrollbar-thumb:hover': { background: alpha(TEXT_SECONDARY, 0.5) },
          },
        },
      },
      MuiButtonBase: {
        styleOverrides: {
          root: {
            '&.Mui-focusVisible': {
              outline: `2px solid ${PRIMARY}`,
              outlineOffset: '2px',
            },
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 10, padding: '10px 24px', fontSize: '0.9rem', fontWeight: 600,
            boxShadow: 'none', transition: 'all 0.2s ease-in-out',
            '&:hover': { transform: 'translateY(-1px)' },
          },
          containedPrimary: {
            background: `linear-gradient(135deg, ${PRIMARY}, #818CF8)`,
            '&:hover': { background: `linear-gradient(135deg, #4F46E5, ${PRIMARY})`, boxShadow: `0 4px 14px ${alpha(PRIMARY, 0.4)}` },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 16, background: isDark ? alpha(BG_PAPER, 0.8) : BG_PAPER,
            backdropFilter: 'blur(20px)', border: `1px solid ${DIVIDER}`,
            boxShadow: isDark ? 'none' : '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
            transition: 'all 0.3s ease-in-out',
            '&:hover': { border: `1px solid ${alpha(PRIMARY, 0.3)}`, boxShadow: `0 8px 32px ${alpha(PRIMARY, 0.15)}` },
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            background: isDark ? alpha(BG_DEFAULT, 0.8) : alpha(BG_PAPER, 0.8),
            backdropFilter: 'blur(20px)', borderBottom: `1px solid ${DIVIDER}`, boxShadow: 'none',
            color: TEXT_PRIMARY,
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: { background: BG_PAPER, borderRight: `1px solid ${DIVIDER}` },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 10,
              '& fieldset': { borderColor: alpha(TEXT_SECONDARY, 0.2) },
              '&:hover fieldset': { borderColor: alpha(PRIMARY, 0.5) },
              '&.Mui-focused fieldset': { borderColor: PRIMARY },
            },
          },
        },
      },
    },
  });
};

export default getTheme('dark'); // Fallback export

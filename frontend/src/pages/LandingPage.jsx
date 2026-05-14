import { useNavigate } from 'react-router-dom';
import { Box, Button, Container, Typography, Grid, Card, CardContent, alpha } from '@mui/material';
import { RocketLaunch, Speed, Security, TrendingUp, Groups, School } from '@mui/icons-material';
import useAuth from '../hooks/useAuth';

const features = [
  { icon: <Speed sx={{ fontSize: 40 }} />, title: 'Performance Tracking', desc: 'Monitor employee performance with real-time dashboards and analytics.' },
  { icon: <TrendingUp sx={{ fontSize: 40 }} />, title: 'Development Plans', desc: 'Create personalized development paths for career growth.' },
  { icon: <Groups sx={{ fontSize: 40 }} />, title: 'Team Management', desc: 'Manage teams, set goals, and track collective progress.' },
  { icon: <School sx={{ fontSize: 40 }} />, title: 'Training Records', desc: 'Track training completions and certifications across the org.' },
  { icon: <Security sx={{ fontSize: 40 }} />, title: 'Role-Based Access', desc: 'Secure access control for admins, managers, and employees.' },
  { icon: <RocketLaunch sx={{ fontSize: 40 }} />, title: 'Career Growth', desc: 'Identify high-potential employees and succession opportunities.' },
];

const LandingPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(180deg, #0F172A 0%, #1E1B4B 100%)' }}>
      {/* Hero */}
      <Box sx={{ position: 'relative', overflow: 'hidden', py: { xs: 10, md: 16 } }}>
        <Box sx={{
          position: 'absolute', width: 500, height: 500, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99,102,241,0.15), transparent 70%)',
          top: -150, right: -100, animation: 'float 6s ease-in-out infinite',
          '@keyframes float': { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-30px)' } }
        }} />
        <Box sx={{
          position: 'absolute', width: 300, height: 300, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(34,211,238,0.1), transparent 70%)',
          bottom: -50, left: -50, animation: 'float 8s ease-in-out infinite reverse'
        }} />

        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <Box sx={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 72, height: 72,
            borderRadius: 4, background: 'linear-gradient(135deg, #6366F1, #22D3EE)', mb: 3
          }}>
            <RocketLaunch sx={{ fontSize: 36, color: '#fff' }} />
          </Box>
          <Typography variant="h1" sx={{
            fontSize: { xs: '2.2rem', md: '3.5rem' }, fontWeight: 800,
            background: 'linear-gradient(135deg, #F1F5F9, #22D3EE)', WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent', mb: 2
          }}>
            PerformAI
          </Typography>
          <Typography variant="h5" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto', mb: 4, fontWeight: 400 }}>
            Empower your workforce with intelligent performance tracking, development planning, and career growth tools.
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            {isAuthenticated ? (
              <Button variant="contained" size="large" onClick={() => navigate('/dashboard')}
                sx={{ px: 5, py: 1.5 }}>Go to Dashboard</Button>
            ) : (
              <>
                <Button variant="contained" size="large" onClick={() => navigate('/register')} sx={{ px: 5, py: 1.5 }}>
                  Get Started
                </Button>
                <Button variant="outlined" size="large" onClick={() => navigate('/login')}
                  sx={{
                    px: 5, py: 1.5, borderColor: alpha('#6366F1', 0.5), color: '#818CF8',
                    '&:hover': { borderColor: '#6366F1', background: alpha('#6366F1', 0.08) }
                  }}>
                  Sign In
                </Button>
              </>
            )}
          </Box>
        </Container>
      </Box>

      {/* Features */}
      <Container maxWidth="lg" sx={{ py: 10 }}>
        <Typography variant="h3" textAlign="center" fontWeight={700} gutterBottom>
          Everything You Need
        </Typography>
        <Typography variant="body1" textAlign="center" color="text.secondary" sx={{ mb: 6, maxWidth: 500, mx: 'auto' }}>
          A complete platform to manage performance reviews, track development, and grow careers.
        </Typography>
        <Grid container spacing={3}>
          {features.map((f, i) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={i}>
              <Card sx={{
                height: '100%', textAlign: 'center', p: 1, transition: 'all 0.3s',
                '&:hover': { transform: 'translateY(-6px)' }
              }}>
                <CardContent>
                  <Box sx={{ color: 'primary.main', mb: 2 }}>{f.icon}</Box>
                  <Typography variant="h6" gutterBottom>{f.title}</Typography>
                  <Typography variant="body2" color="text.secondary">{f.desc}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Footer */}
      <Box sx={{ py: 4, borderTop: (t) => `1px solid ${alpha(t.palette.divider, 0.1)}`, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          © {new Date().getFullYear()} Performa by ACME Inc. All rights reserved.
        </Typography>
      </Box>
    </Box>
  );
};

export default LandingPage;

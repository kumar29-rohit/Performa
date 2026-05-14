import { Box, Typography, Grid, Button, LinearProgress, Card, CardContent } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { Flag, School, StarBorder, Timeline } from '@mui/icons-material';
import StatCard from '../../components/dashboard/StatCard';
import ChartWidget from '../../components/dashboard/ChartWidget';
import useAuth from '../../hooks/useAuth';

const progressData = [
  { name: 'Q1', value: 75 },
  { name: 'Q2', value: 85 },
  { name: 'Q3', value: 92 },
  { name: 'Q4', value: 0 },
];

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight={700}>
            My Dashboard
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
            Welcome back, {user?.firstName}. Track your personal growth and goals.
          </Typography>
        </Box>
        <Button variant="contained" color="primary" onClick={() => navigate('/goals')}>Update Goals</Button>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Active Goals" value="4" icon={<Flag />} color="#F59E0B" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Training Hours" value="32" icon={<School />} color="#3B82F6" trend="up" trendValue="12h" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Latest Review" value="Exceeds" icon={<StarBorder />} color="#10B981" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Career Path Progress" value="65%" icon={<Timeline />} color="#8B5CF6" />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <ChartWidget title="Goal Completion by Quarter" data={progressData} type="line" color="#6366F1" />
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Current Development Plan
              </Typography>
              <Box sx={{ mt: 3 }}>
                <Typography variant="body2" fontWeight={500} gutterBottom>
                  Advanced React Patterns
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                  <LinearProgress variant="determinate" value={80} sx={{ flex: 1, height: 8, borderRadius: 4 }} color="primary" />
                  <Typography variant="body2" color="text.secondary">80%</Typography>
                </Box>

                <Typography variant="body2" fontWeight={500} gutterBottom>
                  Leadership Communication
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                  <LinearProgress variant="determinate" value={45} sx={{ flex: 1, height: 8, borderRadius: 4 }} color="secondary" />
                  <Typography variant="body2" color="text.secondary">45%</Typography>
                </Box>
                
                <Button variant="outlined" fullWidth sx={{ mt: 2 }} onClick={() => navigate('/training/my-plan')}>View Full Plan</Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default EmployeeDashboard;

import { Box, Typography, Grid, Button } from '@mui/material';
import { People, RateReview, AutoGraph, Warning } from '@mui/icons-material';
import StatCard from '../../components/dashboard/StatCard';
import ChartWidget from '../../components/dashboard/ChartWidget';
import ActivityFeed from '../../components/dashboard/ActivityFeed';
import useAuth from '../../hooks/useAuth';
import useSnackbar from '../../hooks/useSnackbar';

const dummyChartData = [
  { name: 'Jan', value: 40 },
  { name: 'Feb', value: 30 },
  { name: 'Mar', value: 60 },
  { name: 'Apr', value: 80 },
  { name: 'May', value: 50 },
  { name: 'Jun', value: 90 },
];

const dummyActivities = [
  { id: 1, userFirstName: 'Sarah', userLastName: 'Johnson', action: 'completed a performance review for John Doe', createdAt: new Date() },
  { id: 2, userFirstName: 'Michael', userLastName: 'Chen', action: 'updated his development plan', createdAt: new Date(Date.now() - 86400000) },
  { id: 3, userFirstName: 'Emily', userLastName: 'Davis', action: 'was promoted to Senior Engineer', createdAt: new Date(Date.now() - 172800000) },
];

const AdminDashboard = () => {
  const { user } = useAuth();
  const { showSnackbar } = useSnackbar();

  const handleGenerateReport = () => {
    showSnackbar('Generating organization report...', 'info');
    setTimeout(() => {
      window.print();
    }, 1000);
  };

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Organization Overview
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
            Welcome back, {user?.firstName}. Here is what's happening across the company.
          </Typography>
        </Box>
        <Button variant="contained" color="primary" onClick={handleGenerateReport}>Generate Report</Button>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Employees" value="1,245" icon={<People />} color="#6366F1" trend="up" trendValue="4.2%" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Pending Reviews" value="156" icon={<RateReview />} color="#22D3EE" trend="down" trendValue="12%" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Avg Performance" value="4.2/5" icon={<AutoGraph />} color="#10B981" trend="up" trendValue="0.1" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Attrition Risk" value="8%" icon={<Warning />} color="#F59E0B" trend="up" trendValue="1.5%" />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <ChartWidget title="Company Performance Trends" data={dummyChartData} type="area" color="#6366F1" />
        </Grid>
        <Grid item xs={12} lg={4}>
          <ActivityFeed activities={dummyActivities} />
        </Grid>
      </Grid>
    </Box>
  );
};

export default AdminDashboard;

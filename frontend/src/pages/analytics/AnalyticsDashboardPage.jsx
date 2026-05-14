import { useState, useEffect } from 'react';
import {
  Box, Typography, Grid, Card, CardContent, CircularProgress,
  Button, IconButton, alpha
} from '@mui/material';
import {
  Download, Group, Star, TrendingUp, Warning, School
} from '@mui/icons-material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import analyticsService from '../../services/analyticsService';
import useSnackbar from '../../hooks/useSnackbar';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const KPIWidget = ({ title, value, icon, color, subtitle }) => (
  <Card sx={{ height: '100%', borderBottom: `4px solid`, borderColor: `${color}.main` }}>
    <CardContent>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="body2" color="text.secondary" fontWeight={600} gutterBottom>
            {title}
          </Typography>
          <Typography variant="h3" fontWeight={700} color={`${color}.main`}>
            {value}
          </Typography>
        </Box>
        <Box sx={{ p: 1, borderRadius: 2, bgcolor: (t) => alpha(t.palette[color].main, 0.1), color: `${color}.main` }}>
          {icon}
        </Box>
      </Box>
      {subtitle && (
        <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
          {subtitle}
        </Typography>
      )}
    </CardContent>
  </Card>
);

const AnalyticsDashboardPage = () => {
  const { showSnackbar } = useSnackbar();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await analyticsService.getDashboardData();
        setData(res.data);
      } catch (err) {
        showSnackbar('Failed to load dashboard data', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleExport = () => {
    showSnackbar('Preparing your report...', 'info');
    
    // Simple delay to make it feel like it's processing
    setTimeout(() => {
      window.print();
      showSnackbar('Report generated successfully!', 'success');
    }, 1000);
  };

  if (loading) return <Box sx={{ p: 5, textAlign: 'center' }}><CircularProgress /></Box>;
  if (!data) return null;

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" fontWeight={700}>Organization Analytics</Typography>
          <Typography variant="body1" color="text.secondary">
            Advanced KPIs and organizational metrics.
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<Download />} onClick={handleExport}>
          Export Report
        </Button>
      </Box>

      {/* KPI Widgets */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <KPIWidget
            title="Total Employees"
            value={data.kpis.totalEmployees}
            icon={<Group fontSize="large" />}
            color="primary"
            subtitle="Active workforce"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KPIWidget
            title="Avg. Performance Rating"
            value={data.kpis.avgRating}
            icon={<Star fontSize="large" />}
            color="warning"
            subtitle="Out of 5 stars"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KPIWidget
            title="Training Completion"
            value={`${data.kpis.trainingCompletionRate}%`}
            icon={<School fontSize="large" />}
            color="success"
            subtitle="Overall organizational rate"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KPIWidget
            title="Attrition Rate"
            value={`${data.kpis.attritionRate}%`}
            icon={<Warning fontSize="large" />}
            color="error"
            subtitle="Inactive accounts"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Performance Distribution */}
        <Grid item xs={12} md={8}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>Performance Distribution</Typography>
              <Box sx={{ height: 350, mt: 3 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.charts.performanceDist}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <RechartsTooltip cursor={{ fill: 'rgba(0,0,0,0.05)' }} />
                    <Bar dataKey="count" fill="#1976d2" radius={[4, 4, 0, 0]} name="Employees" />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Skill Category Distribution */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>Skill Distribution</Typography>
              <Box sx={{ height: 350, display: 'flex', justifyContent: 'center' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.charts.skillDist}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {data.charts.skillDist.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip />
                    <Legend verticalAlign="bottom" height={36}/>
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Department Distribution */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>Headcount by Department</Typography>
              <Box sx={{ height: 300, mt: 2 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.charts.deptDist} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" allowDecimals={false} />
                    <YAxis dataKey="name" type="category" width={100} />
                    <RechartsTooltip />
                    <Bar dataKey="count" fill="#9c27b0" radius={[0, 4, 4, 0]} name="Employees" />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Training Status */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>Training Enrollments</Typography>
              <Box sx={{ height: 300, display: 'flex', justifyContent: 'center' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.charts.trainingDist}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      dataKey="value"
                      label
                    >
                      <Cell fill="#2e7d32" /> {/* Completed */}
                      <Cell fill="#ed6c02" /> {/* In Progress */}
                      <Cell fill="#757575" /> {/* Not Started */}
                    </Pie>
                    <RechartsTooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

      </Grid>
    </Box>
  );
};

export default AnalyticsDashboardPage;

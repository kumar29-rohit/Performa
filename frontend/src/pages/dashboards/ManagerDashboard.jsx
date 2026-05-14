import { Box, Typography, Grid, Button } from '@mui/material';
import { Groups, TaskAlt, Lightbulb, TrendingUp } from '@mui/icons-material';
import StatCard from '../../components/dashboard/StatCard';
import ChartWidget from '../../components/dashboard/ChartWidget';
import ActivityFeed from '../../components/dashboard/ActivityFeed';
import useAuth from '../../hooks/useAuth';

const teamSkillData = [
  { name: 'React', value: 85 },
  { name: 'Node.js', value: 70 },
  { name: 'Python', value: 60 },
  { name: 'UI/UX', value: 90 },
  { name: 'DevOps', value: 50 },
];

const teamActivities = [
  { id: 1, userFirstName: 'John', userLastName: 'Doe', action: 'completed React Certification', createdAt: new Date() },
  { id: 2, userFirstName: 'Jane', userLastName: 'Smith', action: 'requested a 1-on-1 meeting', createdAt: new Date(Date.now() - 3600000) },
  { id: 3, userFirstName: 'Bob', userLastName: 'Wilson', action: 'achieved quarterly goals', createdAt: new Date(Date.now() - 86400000) },
];

const ManagerDashboard = () => {
  const { user } = useAuth();

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Team Dashboard
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
            Hello {user?.firstName}. Monitor your team's progress and development.
          </Typography>
        </Box>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Team Size" value="12" icon={<Groups />} color="#3B82F6" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Goals Completed" value="84%" icon={<TaskAlt />} color="#10B981" trend="up" trendValue="5%" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Skill Gaps" value="3" icon={<Lightbulb />} color="#F59E0B" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Promotable" value="2" icon={<TrendingUp />} color="#8B5CF6" />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <ChartWidget title="Team Skill Distribution" data={teamSkillData} type="bar" color="#22D3EE" />
        </Grid>
        <Grid item xs={12} lg={4}>
          <ActivityFeed activities={teamActivities} />
        </Grid>
      </Grid>
    </Box>
  );
};

export default ManagerDashboard;

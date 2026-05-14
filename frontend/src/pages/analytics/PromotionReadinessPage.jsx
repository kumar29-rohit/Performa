import { useState, useEffect } from 'react';
import {
  Box, Typography, Grid, Card, CardContent, CircularProgress,
  Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper
} from '@mui/material';
import { TrendingUp, WorkspacePremium, Warning, AccountCircle } from '@mui/icons-material';
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip
} from 'recharts';
import analyticsService from '../../services/analyticsService';
import useSnackbar from '../../hooks/useSnackbar';

const PromotionReadinessPage = () => {
  const { showSnackbar } = useSnackbar();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReadiness = async () => {
      try {
        const res = await analyticsService.getPromotionReadiness();
        setData(res.data);
      } catch (err) {
        showSnackbar('Failed to load promotion readiness data', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchReadiness();
  }, []);

  if (loading) return <Box sx={{ p: 5, textAlign: 'center' }}><CircularProgress /></Box>;

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700}>Promotion Readiness</Typography>
        <Typography variant="body1" color="text.secondary">
          Data-driven succession planning based on performance, goals, leadership, and training.
        </Typography>
      </Box>

      {/* Top Candidates Cards */}
      <Typography variant="h6" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <WorkspacePremium color="warning" /> Top Candidates
      </Typography>
      
      <Grid container spacing={3} sx={{ mb: 5 }}>
        {data.slice(0, 3).map((emp, index) => {
          const chartData = [
            { subject: 'Performance', A: emp.breakdown.performance, fullMark: 100 },
            { subject: 'Goals', A: emp.breakdown.goals, fullMark: 100 },
            { subject: 'Leadership', A: emp.breakdown.leadership, fullMark: 100 },
            { subject: 'Training', A: emp.breakdown.training, fullMark: 100 },
          ];

          return (
            <Grid item xs={12} md={4} key={emp.id}>
              <Card sx={{ height: '100%', borderTop: '4px solid', borderColor: `${emp.color}.main` }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box>
                      <Typography variant="h6" fontWeight={600} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <AccountCircle color="primary" /> {emp.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {emp.position || 'Employee'}
                      </Typography>
                    </Box>
                    <Chip label={emp.recommendation} color={emp.color} size="small" />
                  </Box>
                  
                  <Box sx={{ textAlign: 'center', mt: 2 }}>
                    <Typography variant="h3" fontWeight={800} color={`${emp.color}.main`}>
                      {emp.totalScore}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">Overall Readiness Score</Typography>
                  </Box>

                  <Box sx={{ height: 250, mt: 2 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
                        <PolarGrid />
                        <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} />
                        <Radar name={emp.name} dataKey="A" stroke="#1976d2" fill="#1976d2" fillOpacity={0.4} />
                        <Tooltip />
                      </RadarChart>
                    </ResponsiveContainer>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
        {data.length === 0 && (
          <Grid item xs={12}>
            <Card sx={{ p: 4, textAlign: 'center' }}><Typography color="text.secondary">No direct reports found.</Typography></Card>
          </Grid>
        )}
      </Grid>

      {/* Full Team Table */}
      {data.length > 0 && (
        <Box>
          <Typography variant="h6" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TrendingUp color="primary" /> Team Readiness Benchmarks
          </Typography>
          <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <Table>
              <TableHead sx={{ bgcolor: 'action.hover' }}>
                <TableRow>
                  <TableCell fontWeight={600}>Employee</TableCell>
                  <TableCell align="center" fontWeight={600}>Overall Score</TableCell>
                  <TableCell align="center" fontWeight={600}>Performance</TableCell>
                  <TableCell align="center" fontWeight={600}>Goals</TableCell>
                  <TableCell align="center" fontWeight={600}>Leadership</TableCell>
                  <TableCell align="center" fontWeight={600}>Training</TableCell>
                  <TableCell align="right" fontWeight={600}>Recommendation</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.map((row) => (
                  <TableRow key={row.id} hover>
                    <TableCell>
                      <Typography variant="subtitle2">{row.name}</Typography>
                      <Typography variant="caption" color="text.secondary">{row.position}</Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography fontWeight={700} color={`${row.color}.main`}>{row.totalScore}</Typography>
                    </TableCell>
                    <TableCell align="center">{row.breakdown.performance}%</TableCell>
                    <TableCell align="center">{row.breakdown.goals}%</TableCell>
                    <TableCell align="center">{row.breakdown.leadership}%</TableCell>
                    <TableCell align="center">{row.breakdown.training}%</TableCell>
                    <TableCell align="right">
                      <Chip label={row.recommendation} color={row.color} size="small" variant={row.color === 'error' ? 'outlined' : 'filled'} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}
    </Box>
  );
};

export default PromotionReadinessPage;

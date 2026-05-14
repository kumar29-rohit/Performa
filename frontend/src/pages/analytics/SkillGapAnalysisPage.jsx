import { useState, useEffect } from 'react';
import {
  Box, Typography, Grid, Card, CardContent, CircularProgress,
  List, ListItem, ListItemIcon, ListItemText, Chip, alpha
} from '@mui/material';
import {
  TrendingUp, Warning, CheckCircle, Lightbulb, AutoFixHigh, School
} from '@mui/icons-material';
import {
  RadialBarChart, RadialBar, Legend, Tooltip as RechartsTooltip, ResponsiveContainer
} from 'recharts';
import analyticsService from '../../services/analyticsService';
import useAuth from '../../hooks/useAuth';
import useSnackbar from '../../hooks/useSnackbar';

const SkillGapAnalysisPage = () => {
  const { user } = useAuth();
  const { showSnackbar } = useSnackbar();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    const loadAnalysis = async () => {
      try {
        if (user?.role === 'EMPLOYEE') {
          const res = await analyticsService.getMyGapAnalysis();
          setData(res.data);
        } else {
          // Defaults to viewing Team Gaps if Manager
          const res = await analyticsService.getTeamGapAnalysis();
          setData(res.data);
        }
      } catch (err) {
        showSnackbar('Failed to load gap analysis', 'error');
      } finally {
        setLoading(false);
      }
    };
    loadAnalysis();
  }, [user, showSnackbar]);

  if (loading) return <Box sx={{ p: 5, textAlign: 'center' }}><CircularProgress /></Box>;

  // Render Employee specific Analysis
  if (user?.role === 'EMPLOYEE') {
    const chartData = [
      { name: 'Readiness', value: data.readinessPercentage, fill: data.readinessPercentage > 80 ? '#2e7d32' : '#ed6c02' }
    ];

    return (
      <Box>
        <Typography variant="h4" fontWeight={700} gutterBottom>AI Skill Gap Analysis</Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          Personalized competency evaluation and growth recommendations.
        </Typography>

        <Grid container spacing={3}>
          {/* Readiness Score Card */}
          <Grid item xs={12} md={4}>
            <Card sx={{ height: '100%', textAlign: 'center', p: 2 }}>
              <Typography variant="h6" fontWeight={600}>Role Readiness</Typography>
              <Box sx={{ height: 250, mt: 2 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart cx="50%" cy="50%" innerRadius="70%" outerRadius="100%" barSize={20} data={chartData} startAngle={90} endAngle={-270}>
                    <RadialBar minAngle={15} background clockWise dataKey="value" cornerRadius={10} />
                    <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="progress-label" fill="currentColor" style={{ fontSize: '2rem', fontWeight: 'bold' }}>
                      {data.readinessPercentage}%
                    </text>
                  </RadialBarChart>
                </ResponsiveContainer>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Based on your current proficiency versus role target requirements.
              </Typography>
            </Card>
          </Grid>

          {/* Smart Insights Panel */}
          <Grid item xs={12} md={8}>
            <Card sx={{ height: '100%', bgcolor: (t) => alpha(t.palette.primary.main, 0.03) }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                  <AutoFixHigh color="primary" />
                  <Typography variant="h6" fontWeight={600} color="primary.main">Smart Insights</Typography>
                </Box>
                <List sx={{ pt: 0 }}>
                  {data.insights.map((insight, idx) => (
                    <ListItem key={idx} alignItems="flex-start" sx={{ px: 0, py: 1 }}>
                      <ListItemIcon sx={{ minWidth: 40, mt: 0.5 }}>
                        <Lightbulb color="warning" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText
                        primary={<Typography variant="body1" fontWeight={500}>{insight}</Typography>}
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* Critical Gaps & Recommendations */}
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" fontWeight={600} sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Warning color="error" /> Identified Skill Gaps
                </Typography>
                {data.gaps.length === 0 ? (
                  <Typography color="success.main" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CheckCircle /> You have no skill gaps! Excellent work.
                  </Typography>
                ) : (
                  <List>
                    {data.gaps.map((gap, i) => (
                      <ListItem key={i} divider={i < data.gaps.length - 1} sx={{ px: 0 }}>
                        <ListItemText
                          primary={gap.skillName}
                          secondary={`Current: Lvl ${gap.current} | Target: Lvl ${gap.target}`}
                        />
                        <Chip label={`Gap: -${gap.gapSize}`} color="error" size="small" />
                      </ListItem>
                    ))}
                  </List>
                )}
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" fontWeight={600} sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <School color="info" /> Training Recommendations
                </Typography>
                {data.recommendations.length === 0 ? (
                  <Typography color="text.secondary">No training required at this time.</Typography>
                ) : (
                  <List>
                    {data.recommendations.map((rec, i) => (
                      <ListItem key={i} sx={{ bgcolor: (t) => alpha(t.palette.info.main, 0.05), borderRadius: 2, mb: 1 }}>
                        <ListItemText
                          primary={<Typography fontWeight={600}>{rec.title}</Typography>}
                          secondary={`Type: ${rec.type}`}
                        />
                        <Chip label={rec.priority} color={rec.priority === 'High' ? 'error' : 'warning'} size="small" />
                      </ListItem>
                    ))}
                  </List>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    );
  }

  // --- Render Manager/Team Analysis ---
  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>Team AI Analytics</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Aggregated competency metrics and risk analysis across your team.
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card sx={{ textAlign: 'center', p: 3, height: '100%' }}>
            <Typography variant="h6" color="text.secondary">Average Team Readiness</Typography>
            <Typography variant="h2" fontWeight={800} color={data.avgTeamReadiness > 80 ? 'success.main' : 'warning.main'} sx={{ mt: 2 }}>
              {data.avgTeamReadiness}%
            </Typography>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ textAlign: 'center', p: 3, height: '100%' }}>
            <Typography variant="h6" color="text.secondary">Total Skill Gaps Detected</Typography>
            <Typography variant="h2" fontWeight={800} color="error.main" sx={{ mt: 2 }}>
              {data.totalTeamGaps}
            </Typography>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>Top Missing Skills</Typography>
            <List disablePadding>
              {data.topCommonGaps.map((gap, i) => (
                <ListItem key={i} disablePadding sx={{ py: 0.5 }}>
                  <ListItemText primary={gap.skill} secondary={`${gap.affectedEmployees} employees need training`} />
                </ListItem>
              ))}
              {data.topCommonGaps.length === 0 && <Typography variant="body2">No common gaps identified.</Typography>}
            </List>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <AutoFixHigh color="primary" />
                <Typography variant="h6" fontWeight={600}>AI Insights & Action Plan</Typography>
              </Box>
              <Typography variant="body1" paragraph>
                Based on current matrix data, your team is highly technical but lacks in <strong>{data.topCommonGaps[0]?.skill || 'certain'}</strong>.
                It is strongly recommended to provision targeted training workshops for the {data.topCommonGaps[0]?.affectedEmployees || 0} affected team members to mitigate project delivery risks.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SkillGapAnalysisPage;

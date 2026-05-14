import { useState, useEffect } from 'react';
import {
  Box, Typography, Grid, Card, CardContent, CircularProgress,
  Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Alert, AlertTitle
} from '@mui/material';
import { Warning, CrisisAlert, MonitorHeart, InfoOutlined } from '@mui/icons-material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell } from 'recharts';
import analyticsService from '../../services/analyticsService';
import useSnackbar from '../../hooks/useSnackbar';

const AttritionRiskPage = () => {
  const { showSnackbar } = useSnackbar();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRiskData = async () => {
      try {
        const res = await analyticsService.getAttritionRisk();
        setData(res.data);
      } catch (err) {
        showSnackbar('Failed to load attrition risk data', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchRiskData();
  }, []);

  if (loading) return <Box sx={{ p: 5, textAlign: 'center' }}><CircularProgress /></Box>;
  if (!data) return null;

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700}>Attrition Risk Prediction</Typography>
        <Typography variant="body1" color="text.secondary">
          Identify flight risks early using predictive metrics based on performance trends, goal stagnation, and engagement.
        </Typography>
      </Box>

      {data.overview.criticalRisks > 0 && (
        <Alert severity="error" icon={<CrisisAlert fontSize="inherit" />} sx={{ mb: 4 }}>
          <AlertTitle>Critical Action Required</AlertTitle>
          There {data.overview.criticalRisks === 1 ? 'is 1 employee' : `are ${data.overview.criticalRisks} employees`} at critical risk of leaving. Immediate intervention is strongly recommended.
        </Alert>
      )}

      {/* Top Overview Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={4}>
          <Card sx={{ borderLeft: '4px solid', borderColor: 'primary.main', height: '100%' }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <MonitorHeart color="primary" fontSize="large" />
              <Box>
                <Typography variant="h4" fontWeight={700}>{data.overview.averageRiskScore}</Typography>
                <Typography variant="body2" color="text.secondary">Team Average Risk Score</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card sx={{ borderLeft: '4px solid', borderColor: 'error.main', height: '100%' }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <CrisisAlert color="error" fontSize="large" />
              <Box>
                <Typography variant="h4" fontWeight={700} color="error.main">{data.overview.criticalRisks}</Typography>
                <Typography variant="body2" color="text.secondary">Critical Risk Profiles</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card sx={{ borderLeft: '4px solid', borderColor: 'warning.main', height: '100%' }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Warning color="warning" fontSize="large" />
              <Box>
                <Typography variant="h4" fontWeight={700} color="warning.main">{data.overview.highRisks}</Typography>
                <Typography variant="body2" color="text.secondary">High Risk Profiles</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Chart */}
      {data.employees.length > 0 && (
        <Card sx={{ mb: 5 }}>
          <CardContent>
            <Typography variant="h6" fontWeight={600} gutterBottom>Risk Distribution</Typography>
            <Box sx={{ height: 300, mt: 2 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.employees} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} />
                  <RechartsTooltip cursor={{ fill: 'rgba(0,0,0,0.05)' }} />
                  <Bar dataKey="riskScore" name="Risk Score" radius={[4, 4, 0, 0]}>
                    {data.employees.map((entry, index) => {
                      let fill = '#2e7d32'; // success
                      if (entry.riskScore >= 75) fill = '#d32f2f'; // error
                      else if (entry.riskScore >= 50) fill = '#ed6c02'; // warning
                      else if (entry.riskScore >= 30) fill = '#0288d1'; // info
                      return <Cell key={`cell-${index}`} fill={fill} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Employee List */}
      <Typography variant="h6" fontWeight={600} gutterBottom>Detailed Risk Analysis</Typography>
      <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
        <Table>
          <TableHead sx={{ bgcolor: 'action.hover' }}>
            <TableRow>
              <TableCell fontWeight={600}>Employee</TableCell>
              <TableCell align="center" fontWeight={600}>Score (0-100)</TableCell>
              <TableCell fontWeight={600}>Status</TableCell>
              <TableCell fontWeight={600}>Warning Indicators</TableCell>
              <TableCell fontWeight={600}>AI Recommendation</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.employees.map((row) => (
              <TableRow key={row.id} hover>
                <TableCell>
                  <Typography variant="subtitle2">{row.name}</Typography>
                  <Typography variant="caption" color="text.secondary">{row.position}</Typography>
                </TableCell>
                <TableCell align="center">
                  <Typography fontWeight={700} color={`${row.color}.main`}>{row.riskScore}</Typography>
                </TableCell>
                <TableCell>
                  <Chip label={row.category} color={row.color} size="small" variant="outlined" />
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                    {row.warningIndicators.map((warning, i) => (
                      <Typography key={i} variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <InfoOutlined fontSize="inherit" color="action" /> {warning}
                      </Typography>
                    ))}
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{row.recommendation}</Typography>
                </TableCell>
              </TableRow>
            ))}
            {data.employees.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                  <Typography color="text.secondary">No direct reports found.</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default AttritionRiskPage;

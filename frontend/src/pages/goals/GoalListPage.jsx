import { useState, useEffect } from 'react';
import {
  Box, Typography, Grid, Card, CardContent, LinearProgress, Chip,
  Button, TextField, MenuItem, Dialog, DialogTitle, DialogContent,
  DialogActions, Slider, CircularProgress, alpha
} from '@mui/material';
import { Add as AddIcon, EmojiEvents, TrackChanges, AssignmentTurnedIn } from '@mui/icons-material';
import goalService from '../../services/goalService';
import useSnackbar from '../../hooks/useSnackbar';
import { formatDate } from '../../utils';

const categoryColors = {
  PERFORMANCE: 'primary',
  DEVELOPMENT: 'secondary',
  BEHAVIORAL: 'info',
  PROJECT: 'warning'
};

const GoalListPage = () => {
  const { showSnackbar } = useSnackbar();

  const [goals, setGoals] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // New Goal Modal
  const [openModal, setOpenModal] = useState(false);
  const [newGoal, setNewGoal] = useState({ title: '', category: 'PERFORMANCE', description: '', deadline: '' });

  // Update Progress Modal
  const [progressModal, setProgressModal] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [progressVal, setProgressVal] = useState(0);

  const fetchGoalsAndStats = async () => {
    setLoading(true);
    try {
      const [goalsRes, statsRes] = await Promise.all([
        goalService.getMyGoals(),
        goalService.getMyAnalytics()
      ]);
      setGoals(goalsRes.data);
      setStats(statsRes.data);
    } catch (err) {
      showSnackbar('Failed to load goals data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoalsAndStats();
  }, []);

  const handleCreateGoal = async () => {
    if (!newGoal.title) return;
    try {
      const payload = { ...newGoal };
      if (payload.deadline) payload.deadline = new Date(payload.deadline).toISOString();
      else delete payload.deadline;

      await goalService.createMyGoal(payload);
      showSnackbar('Goal created successfully', 'success');
      setOpenModal(false);
      setNewGoal({ title: '', category: 'PERFORMANCE', description: '', deadline: '' });
      fetchGoalsAndStats();
    } catch (err) {
      showSnackbar('Failed to create goal', 'error');
    }
  };

  const handleUpdateProgress = async () => {
    try {
      await goalService.updateGoalProgress(selectedGoal.id, { progress: progressVal });
      showSnackbar('Goal progress updated', 'success');
      setProgressModal(false);
      fetchGoalsAndStats();
    } catch (err) {
      showSnackbar('Failed to update goal', 'error');
    }
  };

  if (loading) return <Box sx={{ p: 5, textAlign: 'center' }}><CircularProgress /></Box>;

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" fontWeight={700}>My Goals</Typography>
          <Typography variant="body1" color="text.secondary">Set targets, track progress, and achieve more.</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpenModal(true)}>New Goal</Button>
      </Box>

      {/* Analytics Cards */}
      {stats && (
        <Grid container spacing={3} sx={{ mb: 5 }}>
          <Grid item xs={12} sm={4}>
            <Card sx={{ bgcolor: (t) => alpha(t.palette.primary.main, 0.05), border: '1px solid', borderColor: 'primary.light' }}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <TrackChanges color="primary" fontSize="large" />
                <Box>
                  <Typography variant="h4" fontWeight={700}>{stats.totalGoals}</Typography>
                  <Typography variant="body2" color="text.secondary">Total Goals</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Card sx={{ bgcolor: (t) => alpha(t.palette.success.main, 0.05), border: '1px solid', borderColor: 'success.light' }}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <EmojiEvents color="success" fontSize="large" />
                <Box>
                  <Typography variant="h4" fontWeight={700}>{stats.completedGoals}</Typography>
                  <Typography variant="body2" color="text.secondary">Completed</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Card sx={{ bgcolor: (t) => alpha(t.palette.info.main, 0.05), border: '1px solid', borderColor: 'info.light' }}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <AssignmentTurnedIn color="info" fontSize="large" />
                <Box>
                  <Typography variant="h4" fontWeight={700}>{stats.averageProgress}%</Typography>
                  <Typography variant="body2" color="text.secondary">Avg Progress</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Goal List */}
      <Grid container spacing={3}>
        {goals.map(goal => (
          <Grid item xs={12} md={6} key={goal.id}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderLeft: '4px solid', borderLeftColor: `${categoryColors[goal.category]}.main` }}>
              <CardContent sx={{ flexGrow: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1, alignItems: 'flex-start' }}>
                  <Typography variant="h6" fontWeight={600} sx={{ lineHeight: 1.2, pr: 2 }}>{goal.title}</Typography>
                  <Chip label={goal.approvalStatus} size="small" color={goal.approvalStatus === 'APPROVED' ? 'success' : goal.approvalStatus === 'REJECTED' ? 'error' : 'warning'} variant="outlined" />
                </Box>
                
                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                  <Chip label={goal.category} size="small" color={categoryColors[goal.category]} />
                  <Chip label={goal.status.replace('_', ' ')} size="small" variant="outlined" />
                </Box>

                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  {goal.description || 'No description provided.'}
                </Typography>

                <Box sx={{ mb: 1, display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="caption" fontWeight={600}>Progress</Typography>
                  <Typography variant="caption" fontWeight={600}>{goal.progress}%</Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={goal.progress}
                  color={goal.progress === 100 ? 'success' : 'primary'}
                  sx={{ height: 8, borderRadius: 4, mb: 2 }}
                />
                
                {goal.deadline && (
                  <Typography variant="caption" color="error.main" sx={{ display: 'block', mt: 1 }}>
                    Deadline: {formatDate(goal.deadline)}
                  </Typography>
                )}
              </CardContent>
              <Box sx={{ p: 2, pt: 0 }}>
                <Button
                  variant="outlined"
                  fullWidth
                  disabled={goal.status === 'COMPLETED' || goal.status === 'CANCELLED'}
                  onClick={() => { setSelectedGoal(goal); setProgressVal(goal.progress); setProgressModal(true); }}
                >
                  {goal.status === 'COMPLETED' ? 'Goal Completed' : 'Update Progress'}
                </Button>
              </Box>
            </Card>
          </Grid>
        ))}
        {goals.length === 0 && (
          <Grid item xs={12}>
            <Card sx={{ p: 5, textAlign: 'center' }}>
              <Typography color="text.secondary">No goals set yet. Start by creating a new goal!</Typography>
            </Card>
          </Grid>
        )}
      </Grid>

      {/* Add Goal Modal */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} fullWidth maxWidth="sm">
        <DialogTitle>Create New Goal</DialogTitle>
        <DialogContent>
          <TextField required fullWidth label="Goal Title" sx={{ mt: 2, mb: 3 }} value={newGoal.title} onChange={e => setNewGoal(p => ({ ...p, title: e.target.value }))} />
          <TextField required select fullWidth label="Category" sx={{ mb: 3 }} value={newGoal.category} onChange={e => setNewGoal(p => ({ ...p, category: e.target.value }))}>
            <MenuItem value="PERFORMANCE">Performance</MenuItem>
            <MenuItem value="DEVELOPMENT">Development</MenuItem>
            <MenuItem value="BEHAVIORAL">Behavioral</MenuItem>
            <MenuItem value="PROJECT">Project Milestone</MenuItem>
          </TextField>
          <TextField fullWidth type="date" onClick={(e) => { try { e.target.showPicker(); } catch(err){} }} label="Deadline" sx={{ mb: 3, '& input': { color: newGoal.deadline ? 'inherit' : 'transparent' }, '& input:focus': { color: 'inherit' } }} InputLabelProps={{ shrink: true }} value={newGoal.deadline} onChange={e => setNewGoal(p => ({ ...p, deadline: e.target.value }))} />
          <TextField fullWidth multiline rows={3} label="Description / Success Criteria" value={newGoal.description} onChange={e => setNewGoal(p => ({ ...p, description: e.target.value }))} />
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setOpenModal(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreateGoal} disabled={!newGoal.title}>Submit Goal</Button>
        </DialogActions>
      </Dialog>

      {/* Update Progress Modal */}
      <Dialog open={progressModal} onClose={() => setProgressModal(false)} fullWidth maxWidth="xs">
        <DialogTitle>Update Goal Progress</DialogTitle>
        <DialogContent>
          <Typography variant="subtitle2" gutterBottom sx={{ mt: 1 }}>{selectedGoal?.title}</Typography>
          <Box sx={{ mt: 4, px: 2 }}>
            <Slider value={progressVal} onChange={(e, val) => setProgressVal(val)} valueLabelDisplay="on" step={5} marks min={0} max={100} />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setProgressModal(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleUpdateProgress}>Save Progress</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default GoalListPage;

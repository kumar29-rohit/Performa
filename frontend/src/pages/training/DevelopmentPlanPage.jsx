import { useState, useEffect } from 'react';
import {
  Box, Typography, Grid, Card, CardContent, LinearProgress, Chip,
  Button, CircularProgress, Dialog, DialogTitle, DialogContent,
  DialogActions, Slider
} from '@mui/material';
import { CheckCircle, School, AccessTime, Flag } from '@mui/icons-material';
import trainingService from '../../services/trainingService';
import useSnackbar from '../../hooks/useSnackbar';
import { formatDate } from '../../utils';

const DevelopmentPlanPage = () => {
  const { showSnackbar } = useSnackbar();
  
  const [trainings, setTrainings] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Progress Modal
  const [openModal, setOpenModal] = useState(false);
  const [selectedTraining, setSelectedTraining] = useState(null);
  const [progressVal, setProgressVal] = useState(0);

  useEffect(() => {
    fetchMyPlan();
  }, []);

  const fetchMyPlan = async () => {
    setLoading(true);
    try {
      const res = await trainingService.getMyTrainings();
      setTrainings(res.data);
    } catch (err) {
      showSnackbar('Failed to load your development plan', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenProgress = (trainingRecord) => {
    setSelectedTraining(trainingRecord);
    setProgressVal(trainingRecord.progress);
    setOpenModal(true);
  };

  const handleUpdateProgress = async () => {
    try {
      await trainingService.updateProgress(selectedTraining.trainingId, progressVal);
      showSnackbar('Progress updated!', 'success');
      setOpenModal(false);
      fetchMyPlan();
    } catch (err) {
      showSnackbar('Failed to update progress', 'error');
    }
  };

  if (loading) return <Box sx={{ p: 5, textAlign: 'center' }}><CircularProgress /></Box>;

  const activeTrainings = trainings.filter(t => t.status !== 'COMPLETED');
  const completedTrainings = trainings.filter(t => t.status === 'COMPLETED');

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" fontWeight={700}>My Learning Path</Typography>
          <Typography variant="body1" color="text.secondary">Track your active courses, workshops, and certifications.</Typography>
        </Box>
      </Box>

      <Typography variant="h6" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Flag color="primary" /> In Progress ({activeTrainings.length})
      </Typography>
      
      {activeTrainings.length === 0 ? (
        <Card sx={{ p: 4, mb: 4, textAlign: 'center', bgcolor: 'background.default', border: '1px dashed', borderColor: 'divider' }}>
          <Typography color="text.secondary">You are not currently enrolled in any active training.</Typography>
        </Card>
      ) : (
        <Grid container spacing={3} sx={{ mb: 5 }}>
          {activeTrainings.map(record => (
            <Grid item xs={12} md={6} key={record.id}>
              <Card sx={{ borderLeft: '4px solid', borderLeftColor: 'primary.main' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="subtitle1" fontWeight={600}>{record.training.title}</Typography>
                    <Chip label={`${record.progress}%`} size="small" color={record.progress > 0 ? 'primary' : 'default'} />
                  </Box>
                  <Box sx={{ display: 'flex', gap: 2, mb: 2, mt: 1 }}>
                    <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                      <School fontSize="small" /> {record.training.type}
                    </Typography>
                    {record.dueDate && (
                      <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'warning.main' }}>
                        <AccessTime fontSize="small" /> Due: {formatDate(record.dueDate)}
                      </Typography>
                    )}
                  </Box>
                  <LinearProgress variant="determinate" value={record.progress} sx={{ height: 8, borderRadius: 4, mb: 2 }} />
                  <Button variant="outlined" size="small" fullWidth onClick={() => handleOpenProgress(record)}>
                    Update Progress
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Typography variant="h6" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <CheckCircle color="success" /> Completed Achievements ({completedTrainings.length})
      </Typography>

      <Grid container spacing={3}>
        {completedTrainings.map(record => (
          <Grid item xs={12} sm={6} md={4} key={record.id}>
            <Card sx={{ bgcolor: 'background.default', border: '1px solid', borderColor: 'success.light' }}>
              <CardContent>
                <Typography variant="subtitle2" fontWeight={600} gutterBottom>{record.training.title}</Typography>
                <Typography variant="caption" color="text.secondary" display="block">
                  Completed on: {formatDate(record.completionDate)}
                </Typography>
                <Chip label="Certified" size="small" color="success" variant="outlined" sx={{ mt: 1 }} />
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Update Progress Modal */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} fullWidth maxWidth="xs">
        <DialogTitle>Update Progress</DialogTitle>
        <DialogContent>
          <Typography variant="body2" gutterBottom sx={{ mt: 1 }}>
            {selectedTraining?.training.title}
          </Typography>
          <Box sx={{ mt: 4, px: 2 }}>
            <Slider
              value={progressVal}
              onChange={(e, val) => setProgressVal(val)}
              valueLabelDisplay="on"
              step={10}
              marks
              min={0}
              max={100}
            />
          </Box>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', mt: 2 }}>
            Drag to 100% to mark as Completed.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpenModal(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleUpdateProgress}>Save Progress</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DevelopmentPlanPage;

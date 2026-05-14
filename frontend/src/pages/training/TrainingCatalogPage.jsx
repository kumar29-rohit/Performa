import { useState, useEffect } from 'react';
import {
  Box, Typography, Grid, Card, CardContent, CardActions, Button, Chip,
  TextField, InputAdornment, Dialog, DialogTitle, DialogContent, DialogActions,
  MenuItem, CircularProgress
} from '@mui/material';
import { Search, Add as AddIcon, PlayCircle, MenuBook, WorkspacePremium, People } from '@mui/icons-material';
import trainingService from '../../services/trainingService';
import useAuth from '../../hooks/useAuth';
import useSnackbar from '../../hooks/useSnackbar';

const typeConfig = {
  COURSE: { icon: <PlayCircle fontSize="small" />, color: 'primary', label: 'Course' },
  WORKSHOP: { icon: <People fontSize="small" />, color: 'secondary', label: 'Workshop' },
  CERTIFICATION: { icon: <WorkspacePremium fontSize="small" />, color: 'warning', label: 'Certification' },
  MENTORSHIP: { icon: <MenuBook fontSize="small" />, color: 'info', label: 'Mentorship' },
};

const TrainingCatalogPage = () => {
  const { user } = useAuth();
  const { showSnackbar } = useSnackbar();

  const [trainings, setTrainings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [openModal, setOpenModal] = useState(false);
  const [newTraining, setNewTraining] = useState({ title: '', type: 'COURSE', description: '', duration: '', provider: '' });

  useEffect(() => {
    fetchTrainings();
  }, []);

  const fetchTrainings = async () => {
    setLoading(true);
    try {
      const res = await trainingService.getAllTrainings();
      setTrainings(res.data);
    } catch (err) {
      showSnackbar('Failed to load training catalog', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddTraining = async () => {
    try {
      const payload = { ...newTraining, duration: newTraining.duration ? parseInt(newTraining.duration) : null };
      await trainingService.createTraining(payload);
      showSnackbar('Training created successfully', 'success');
      setNewTraining({ title: '', type: 'COURSE', description: '', duration: '', provider: '' });
      setOpenModal(false);
      fetchTrainings();
    } catch (err) {
      showSnackbar('Failed to create training', 'error');
    }
  };

  const handleToggleEnrollment = async (training) => {
    try {
      if (training.isEnrolled) {
        await trainingService.deenrollTraining(training.id);
        showSnackbar(`De-enrolled from ${training.title}`, 'info');
      } else {
        await trainingService.assignTraining({ 
          trainingId: training.id, 
          dueDate: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString() 
        });
        showSnackbar(`Enrolled in ${training.title}!`, 'success');
      }
      fetchTrainings();
    } catch (err) {
      showSnackbar('Action failed. Please try again.', 'error');
    }
  };

  const filteredTrainings = trainings.filter(t => t.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight={700}>Learning Catalog</Typography>
          <Typography variant="body1" color="text.secondary">Discover courses, workshops, and certifications.</Typography>
        </Box>
        {(user?.role === 'ADMIN' || user?.role === 'MANAGER') && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpenModal(true)}>Add Training</Button>
        )}
      </Box>

      <TextField
        fullWidth placeholder="Search catalog..." value={search} onChange={(e) => setSearch(e.target.value)} sx={{ mb: 4 }}
        InputProps={{ startAdornment: <InputAdornment position="start"><Search /></InputAdornment> }}
      />

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}><CircularProgress /></Box>
      ) : (
        <Grid container spacing={3}>
          {filteredTrainings.map(training => {
            const config = typeConfig[training.type] || typeConfig.COURSE;
            return (
              <Grid item xs={12} sm={6} md={4} key={training.id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                      <Chip icon={config.icon} label={config.label} color={config.color} size="small" variant="outlined" sx={{ borderRadius: 1 }} />
                      {training.duration && <Typography variant="caption" color="text.secondary">{training.duration} mins</Typography>}
                    </Box>
                    <Typography variant="h6" fontWeight={600} gutterBottom>{training.title}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {training.description || 'No description available.'}
                    </Typography>
                    {training.provider && (
                      <Typography variant="caption" display="block" sx={{ mt: 2, fontWeight: 500 }}>Provider: {training.provider}</Typography>
                    )}
                  </CardContent>
                  <CardActions sx={{ p: 2, pt: 0 }}>
                    <Button 
                      fullWidth 
                      variant={training.isEnrolled ? "outlined" : "contained"} 
                      color={training.isEnrolled ? "secondary" : "primary"} 
                      onClick={() => handleToggleEnrollment(training)}
                    >
                      {training.isEnrolled ? "Enrolled" : "Enroll Now"}
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Add Training Modal */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add New Learning Material</DialogTitle>
        <DialogContent>
          <TextField required fullWidth label="Title" sx={{ mt: 2, mb: 3 }} value={newTraining.title} onChange={e => setNewTraining(p => ({ ...p, title: e.target.value }))} />
          <TextField required select fullWidth label="Type" sx={{ mb: 3 }} value={newTraining.type} onChange={e => setNewTraining(p => ({ ...p, type: e.target.value }))}>
            <MenuItem value="COURSE">Course</MenuItem>
            <MenuItem value="WORKSHOP">Workshop</MenuItem>
            <MenuItem value="CERTIFICATION">Certification</MenuItem>
            <MenuItem value="MENTORSHIP">Mentorship Program</MenuItem>
          </TextField>
          <TextField fullWidth multiline rows={3} label="Description" sx={{ mb: 3 }} value={newTraining.description} onChange={e => setNewTraining(p => ({ ...p, description: e.target.value }))} />
          <Grid container spacing={2}>
            <Grid item xs={6}><TextField required fullWidth label="Duration (minutes)" type="number" value={newTraining.duration} onChange={e => setNewTraining(p => ({ ...p, duration: e.target.value }))} /></Grid>
            <Grid item xs={6}><TextField fullWidth label="Provider / Platform" value={newTraining.provider} onChange={e => setNewTraining(p => ({ ...p, provider: e.target.value }))} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setOpenModal(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAddTraining} disabled={!newTraining.title || !newTraining.duration}>Add to Catalog</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default TrainingCatalogPage;

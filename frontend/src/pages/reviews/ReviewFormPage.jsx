import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Card, CardContent, Typography, Grid, Button, TextField,
  MenuItem, CircularProgress, Divider, Rating
} from '@mui/material';
import { Save, ArrowBack, AutoFixHigh } from '@mui/icons-material';
import reviewService from '../../services/reviewService';
import userService from '../../services/userService';
import analyticsService from '../../services/analyticsService';
import useAuth from '../../hooks/useAuth';
import useSnackbar from '../../hooks/useSnackbar';
import ReviewTimeline from '../../components/reviews/ReviewTimeline';

const ReviewFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showSnackbar } = useSnackbar();

  const isNew = id === 'new';

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [review, setReview] = useState({
    title: '', type: 'QUARTERLY', status: 'DRAFT', employeeId: '',
    reviewerId: user?.id, periodStart: '', periodEnd: '',
    rating: 0, strengths: [], weaknesses: [], selfReview: '', managerReview: '', goals: ''
  });

  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    // If admin/manager, fetch employees for dropdown
    if (user?.role !== 'EMPLOYEE' && isNew) {
      userService.getAllUsers({ limit: 100 }).then(res => setEmployees(res.data));
    }
  }, [user, isNew]);

  useEffect(() => {
    if (!isNew) {
      reviewService.getReviewById(id)
        .then(res => {
          // Format dates for input type="date"
          const data = res.data;
          data.periodStart = data.periodStart ? data.periodStart.split('T')[0] : '';
          data.periodEnd = data.periodEnd ? data.periodEnd.split('T')[0] : '';
          setReview(data);
        })
        .catch(() => {
          showSnackbar('Failed to load review', 'error');
          navigate('/reviews');
        })
        .finally(() => setLoading(false));
    }
  }, [id, isNew, navigate, showSnackbar]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setReview(prev => ({ ...prev, [name]: value }));
  };

  const handleGenerateSummary = async () => {
    if (!review.employeeId) {
      showSnackbar('Please select an employee first.', 'warning');
      return;
    }
    setGenerating(true);
    try {
      const res = await analyticsService.generateSummary(review.employeeId);
      const { generatedReview, suggestedStrengths, suggestedWeaknesses } = res.data;
      setReview(prev => ({
        ...prev,
        managerReview: generatedReview,
        strengths: suggestedStrengths,
        weaknesses: suggestedWeaknesses
      }));
      showSnackbar('AI Summary generated successfully!', 'success');
    } catch (err) {
      showSnackbar('Failed to generate summary.', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleArrayChange = (name, value) => {
    setReview(prev => ({ ...prev, [name]: value.split(',').map(s => s.trim()) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (review.periodStart && review.periodEnd && new Date(review.periodStart) > new Date(review.periodEnd)) {
      showSnackbar('Period start date cannot be later than period end date.', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = { ...review };
      
      // Fix dates for ISO8601
      if (payload.periodStart) payload.periodStart = new Date(payload.periodStart).toISOString();
      if (payload.periodEnd) payload.periodEnd = new Date(payload.periodEnd).toISOString();

      if (isNew) {
        await reviewService.createReview(payload);
        showSnackbar('Review created successfully', 'success');
        navigate('/reviews');
      } else {
        await reviewService.updateReview(id, payload);
        showSnackbar('Review updated successfully', 'success');
      }
    } catch (err) {
      showSnackbar(err.response?.data?.message || 'Action failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Box sx={{ p: 5, textAlign: 'center' }}><CircularProgress /></Box>;

  // Permissions logic
  const isManagerOrAdmin = user?.role === 'ADMIN' || user?.role === 'MANAGER';
  const isEmployeeSelf = user?.role === 'EMPLOYEE';
  const canEditBaseInfo = isNew && isManagerOrAdmin;
  const canEditSelfReview = (isEmployeeSelf && review.status !== 'COMPLETED') || (isNew);
  const canEditManagerReview = (isManagerOrAdmin && review.status !== 'COMPLETED') || (isNew);

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/reviews')}>Back</Button>
        <Typography variant="h4" fontWeight={700}>{isNew ? 'Create New Review' : `Review: ${review.title}`}</Typography>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <form onSubmit={handleSubmit}>
            <Card sx={{ mb: 3 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={600} gutterBottom>Review Details</Typography>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth label="Review Title" name="title" value={review.title} onChange={handleChange} required disabled={!canEditBaseInfo} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField select fullWidth label="Review Type" name="type" value={review.type} onChange={handleChange} disabled={!canEditBaseInfo}>
                      <MenuItem value="QUARTERLY">Quarterly</MenuItem>
                      <MenuItem value="ANNUAL">Annual</MenuItem>
                      <MenuItem value="PROBATION">Probation</MenuItem>
                      <MenuItem value="PROJECT">Project</MenuItem>
                    </TextField>
                  </Grid>
                  {isNew && (
                    <Grid item xs={12}>
                      <TextField select fullWidth label="Employee" name="employeeId" value={review.employeeId} onChange={handleChange} required sx={{ minWidth: 250 }}>
                        {employees.length === 0 && <MenuItem disabled>Loading employees...</MenuItem>}
                        {employees.map(emp => (
                          <MenuItem key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName} ({emp.email})</MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                  )}
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth type="date" onClick={(e) => { try { e.target.showPicker(); } catch(err){} }} label="Period Start" name="periodStart" value={review.periodStart} onChange={handleChange} InputLabelProps={{ shrink: true }} sx={{ '& input': { color: review.periodStart ? 'inherit' : 'transparent' }, '& input:focus': { color: 'inherit' } }} required disabled={!canEditBaseInfo} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth type="date" onClick={(e) => { try { e.target.showPicker(); } catch(err){} }} label="Period End" name="periodEnd" value={review.periodEnd} onChange={handleChange} InputLabelProps={{ shrink: true }} sx={{ '& input': { color: review.periodEnd ? 'inherit' : 'transparent' }, '& input:focus': { color: 'inherit' } }} required disabled={!canEditBaseInfo} />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField select fullWidth label="Status" name="status" value={review.status} onChange={handleChange} disabled={!isManagerOrAdmin}>
                      <MenuItem value="DRAFT">Draft</MenuItem>
                      <MenuItem value="SELF_REVIEW_PENDING">Pending Self Review</MenuItem>
                      <MenuItem value="MANAGER_REVIEW_PENDING">Pending Manager Review</MenuItem>
                      <MenuItem value="COMPLETED">Completed</MenuItem>
                    </TextField>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            <Card sx={{ mb: 3 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={600} gutterBottom>Self Review</Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  To be filled out by the employee. Reflect on achievements, challenges, and core competencies.
                </Typography>
                <TextField
                  fullWidth multiline rows={4}
                  placeholder="Employee self-evaluation..."
                  name="selfReview"
                  value={review.selfReview || ''}
                  onChange={handleChange}
                  disabled={!canEditSelfReview}
                  sx={{ mt: 2 }}
                />
              </CardContent>
            </Card>

            <Card sx={{ mb: 3 }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 2 }}>
                  <Typography variant="h6" fontWeight={600}>Manager Evaluation</Typography>
                  {canEditManagerReview && review.employeeId && (
                    <Button 
                      variant="outlined" 
                      color="secondary" 
                      startIcon={generating ? <CircularProgress size={16} color="inherit" /> : <AutoFixHigh />} 
                      onClick={handleGenerateSummary}
                      disabled={generating}
                    >
                      Generate AI Summary
                    </Button>
                  )}
                </Box>
                
                <Box sx={{ my: 3 }}>
                  <Typography component="legend" fontWeight={500}>Overall Rating</Typography>
                  <Rating
                    name="rating"
                    value={Number(review.rating) || 0}
                    precision={0.5}
                    onChange={(e, val) => setReview(prev => ({ ...prev, rating: val }))}
                    disabled={!canEditManagerReview}
                    size="large"
                  />
                </Box>

                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth label="Strengths (comma separated)"
                      value={review.strengths.join(', ')}
                      onChange={(e) => handleArrayChange('strengths', e.target.value)}
                      disabled={!canEditManagerReview}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth label="Areas for Improvement (comma separated)"
                      value={review.weaknesses.join(', ')}
                      onChange={(e) => handleArrayChange('weaknesses', e.target.value)}
                      disabled={!canEditManagerReview}
                    />
                  </Grid>
                </Grid>

                <TextField
                  fullWidth multiline rows={4}
                  label="Manager Comments"
                  name="managerReview"
                  value={review.managerReview || ''}
                  onChange={handleChange}
                  disabled={!canEditManagerReview}
                  sx={{ mt: 3 }}
                />

                <TextField
                  fullWidth multiline rows={3}
                  label="Future Goals"
                  name="goals"
                  value={review.goals || ''}
                  onChange={handleChange}
                  disabled={!canEditManagerReview}
                  sx={{ mt: 3 }}
                />
              </CardContent>
            </Card>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mb: 4 }}>
              <Button onClick={() => navigate('/reviews')} color="inherit" disabled={saving}>Cancel</Button>
              <Button type="submit" variant="contained" startIcon={saving ? <CircularProgress size={20} color="inherit" /> : <Save />} disabled={saving}>
                {isNew ? 'Create Review' : 'Save Changes'}
              </Button>
            </Box>
          </form>
        </Grid>

        {!isNew && (
          <Grid item xs={12} md={4}>
            <Card>
              <ReviewTimeline review={review} />
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default ReviewFormPage;

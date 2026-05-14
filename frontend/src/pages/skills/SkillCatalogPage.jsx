import { useState, useEffect } from 'react';
import {
  Box, Typography, Grid, Card, CardContent, Chip, TextField, InputAdornment, Button,
  Dialog, DialogTitle, DialogContent, DialogActions, MenuItem, CircularProgress
} from '@mui/material';
import { Search, Add as AddIcon, Code, Lightbulb, TrendingUp, Domain } from '@mui/icons-material';
import skillService from '../../services/skillService';
import useAuth from '../../hooks/useAuth';
import useSnackbar from '../../hooks/useSnackbar';

const categoryIcons = {
  TECHNICAL: <Code fontSize="small" />,
  SOFT_SKILL: <Lightbulb fontSize="small" />,
  LEADERSHIP: <TrendingUp fontSize="small" />,
  DOMAIN: <Domain fontSize="small" />
};

const categoryColors = {
  TECHNICAL: 'primary',
  SOFT_SKILL: 'secondary',
  LEADERSHIP: 'warning',
  DOMAIN: 'success'
};

const SkillCatalogPage = () => {
  const { user } = useAuth();
  const { showSnackbar } = useSnackbar();

  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');

  const [openModal, setOpenModal] = useState(false);
  const [newSkill, setNewSkill] = useState({ name: '', category: 'TECHNICAL', description: '' });

  useEffect(() => {
    fetchSkills();
  }, [filterCategory]);

  const fetchSkills = async () => {
    setLoading(true);
    try {
      const res = await skillService.getAllSkills({ category: filterCategory });
      setSkills(res.data);
    } catch (err) {
      showSnackbar('Failed to load skills catalog', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSkill = async () => {
    if (!newSkill.name.trim()) return;
    try {
      await skillService.createSkill(newSkill);
      showSnackbar('Skill added successfully', 'success');
      setOpenModal(false);
      setNewSkill({ name: '', category: 'TECHNICAL', description: '' });
      fetchSkills();
    } catch (err) {
      showSnackbar(err.response?.data?.message || 'Failed to add skill', 'error');
    }
  };

  const filteredSkills = skills.filter(s => s.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight={700}>Skill Catalog</Typography>
          <Typography variant="body1" color="text.secondary">
            Browse and manage organizational competencies.
          </Typography>
        </Box>
        {(user?.role === 'ADMIN' || user?.role === 'MANAGER') && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpenModal(true)}>
            Add New Skill
          </Button>
        )}
      </Box>

      <Box sx={{ mb: 4, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <TextField
          placeholder="Search skills..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ flexGrow: 1, minWidth: 300 }}
          InputProps={{
            startAdornment: <InputAdornment position="start"><Search /></InputAdornment>,
          }}
        />
        <TextField
          select
          label="Category"
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          sx={{ minWidth: 200 }}
        >
          <MenuItem value="">All Categories</MenuItem>
          <MenuItem value="TECHNICAL">Technical</MenuItem>
          <MenuItem value="SOFT_SKILL">Soft Skill</MenuItem>
          <MenuItem value="LEADERSHIP">Leadership</MenuItem>
          <MenuItem value="DOMAIN">Domain Knowledge</MenuItem>
        </TextField>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}><CircularProgress /></Box>
      ) : (
        <Grid container spacing={3}>
          {filteredSkills.map(skill => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={skill.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 } }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Typography variant="h6" fontWeight={600} sx={{ lineHeight: 1.2 }}>{skill.name}</Typography>
                    <Chip
                      icon={categoryIcons[skill.category]}
                      label={skill.category.replace('_', ' ')}
                      size="small"
                      color={categoryColors[skill.category]}
                      variant="outlined"
                      sx={{ ml: 1, borderRadius: 1 }}
                    />
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    {skill.description || 'No description provided.'}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
          {filteredSkills.length === 0 && (
            <Grid item xs={12}>
              <Typography color="text.secondary" textAlign="center" py={5}>No skills found matching your criteria.</Typography>
            </Grid>
          )}
        </Grid>
      )}

      {/* Add Skill Modal */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add New Competency</DialogTitle>
        <DialogContent>
          <TextField fullWidth label="Skill Name" sx={{ mt: 2, mb: 3 }} value={newSkill.name} onChange={(e) => setNewSkill(prev => ({ ...prev, name: e.target.value }))} />
          <TextField select fullWidth label="Category" sx={{ mb: 3 }} value={newSkill.category} onChange={(e) => setNewSkill(prev => ({ ...prev, category: e.target.value }))}>
            <MenuItem value="TECHNICAL">Technical</MenuItem>
            <MenuItem value="SOFT_SKILL">Soft Skill</MenuItem>
            <MenuItem value="LEADERSHIP">Leadership</MenuItem>
            <MenuItem value="DOMAIN">Domain Knowledge</MenuItem>
          </TextField>
          <TextField fullWidth multiline rows={3} label="Description" value={newSkill.description} onChange={(e) => setNewSkill(prev => ({ ...prev, description: e.target.value }))} />
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setOpenModal(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAddSkill} disabled={!newSkill.name}>Save Skill</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SkillCatalogPage;

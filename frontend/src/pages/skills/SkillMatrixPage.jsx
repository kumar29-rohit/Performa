import { useState, useEffect } from 'react';
import {
  Box, Card, CardContent, Typography, Grid, LinearProgress, Chip, CircularProgress,
  Divider, Tooltip, IconButton, Button
} from '@mui/material';
import { Warning, CheckCircle, Assessment } from '@mui/icons-material';
import skillService from '../../services/skillService';
import useAuth from '../../hooks/useAuth';
import useSnackbar from '../../hooks/useSnackbar';
import { getInitials } from '../../utils';

const SkillProgress = ({ name, category, current, target }) => {
  const isGap = current < target;
  const progressPercent = (current / 5) * 100;
  const targetPercent = (target / 5) * 100;

  return (
    <Box sx={{ mb: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="body2" fontWeight={600}>{name}</Typography>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <Typography variant="caption" fontWeight={600} color={isGap ? 'error.main' : 'success.main'}>
            Lvl {current} / {target}
          </Typography>
          {isGap ? (
            <Tooltip title="Skill Gap Detected"><Warning color="error" fontSize="small" /></Tooltip>
          ) : (
            <Tooltip title="Target Met"><CheckCircle color="success" fontSize="small" /></Tooltip>
          )}
        </Box>
      </Box>
      
      <Box sx={{ position: 'relative', height: 10, bgcolor: 'action.hover', borderRadius: 5 }}>
        {/* Target Marker */}
        <Box sx={{
          position: 'absolute', left: `${targetPercent}%`, top: -4, bottom: -4, width: 2,
          bgcolor: 'text.primary', zIndex: 2
        }} />
        {/* Current Progress */}
        <Box sx={{
          position: 'absolute', left: 0, top: 0, bottom: 0, width: `${progressPercent}%`,
          bgcolor: isGap ? 'warning.main' : 'primary.main', borderRadius: 5, zIndex: 1,
          transition: 'width 0.5s ease-in-out'
        }} />
      </Box>
    </Box>
  );
};

const SkillMatrixPage = () => {
  const { user } = useAuth();
  const { showSnackbar } = useSnackbar();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]); // Array of Employees with their skills

  useEffect(() => {
    const loadMatrix = async () => {
      try {
        if (user?.role === 'EMPLOYEE') {
          // Employee sees their own profile mapping
          const res = await skillService.getMySkills();
          setData([{ id: user.id, firstName: user.firstName, lastName: user.lastName, skills: res.data }]);
        } else {
          // Manager/Admin sees team matrix
          const res = await skillService.getTeamMatrix();
          setData(res.data);
        }
      } catch (err) {
        showSnackbar('Failed to load skill matrix', 'error');
      } finally {
        setLoading(false);
      }
    };
    loadMatrix();
  }, [user, showSnackbar]);

  const handleGenerateReport = () => {
    showSnackbar('Generating skill matrix report...', 'info');
    setTimeout(() => {
      window.print();
    }, 1000);
  };

  if (loading) return <Box sx={{ p: 5, textAlign: 'center' }}><CircularProgress /></Box>;

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" fontWeight={700}>Skill Matrix</Typography>
          <Typography variant="body1" color="text.secondary">
            {user?.role === 'EMPLOYEE' ? 'Track your proficiency levels and goals.' : 'Analyze team competencies and identify skill gaps.'}
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<Assessment />} onClick={handleGenerateReport}>Generate Report</Button>
      </Box>

      {data.length === 0 ? (
        <Card sx={{ p: 5, textAlign: 'center' }}>
          <Typography color="text.secondary">No team members or skills found.</Typography>
        </Card>
      ) : (
        <Grid container spacing={4}>
          {data.map((emp) => (
            <Grid item xs={12} md={user?.role === 'EMPLOYEE' ? 12 : 6} lg={user?.role === 'EMPLOYEE' ? 8 : 4} key={emp.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                    <Box sx={{
                      width: 48, height: 48, borderRadius: '50%', bgcolor: 'primary.main',
                      color: 'primary.contrastText', display: 'flex', alignItems: 'center',
                      justifyContent: 'center', fontWeight: 'bold'
                    }}>
                      {getInitials(emp.firstName, emp.lastName)}
                    </Box>
                    <Box>
                      <Typography variant="h6" fontWeight={600} sx={{ lineHeight: 1.1 }}>
                        {emp.firstName} {emp.lastName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {emp.position || 'Employee'}
                      </Typography>
                    </Box>
                  </Box>

                  <Divider sx={{ mb: 3 }} />

                  {emp.skills?.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" fontStyle="italic">
                      No skills mapped yet.
                    </Typography>
                  ) : (
                    <Box>
                      {emp.skills.map((es) => (
                        <SkillProgress
                          key={es.id}
                          name={es.skill.name}
                          category={es.skill.category}
                          current={es.proficiencyLevel}
                          target={es.targetLevel}
                        />
                      ))}
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default SkillMatrixPage;

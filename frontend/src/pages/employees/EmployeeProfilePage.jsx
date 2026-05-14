import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Card, CardContent, Typography, Grid, Avatar, Button,
  Divider, Chip, CircularProgress, alpha
} from '@mui/material';
import { Edit, Email, Phone, Business, Badge, SupervisorAccount } from '@mui/icons-material';
import userService from '../../services/userService';
import useSnackbar from '../../hooks/useSnackbar';
import { getInitials, formatDate } from '../../utils';

const EmployeeProfilePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();
  
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const res = await userService.getUserById(id);
        setEmployee(res.data);
      } catch (err) {
        showSnackbar('Failed to load employee profile', 'error');
        navigate('/employees');
      } finally {
        setLoading(false);
      }
    };
    fetchEmployee();
  }, [id, navigate, showSnackbar]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!employee) return null;

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" fontWeight={700}>Employee Profile</Typography>
        <Button variant="outlined" startIcon={<Edit />}>Edit Profile</Button>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card sx={{ textAlign: 'center', p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
              <Avatar
                src={employee.avatar}
                sx={{ width: 120, height: 120, fontSize: '2.5rem', bgcolor: 'primary.main', border: '4px solid', borderColor: 'background.paper', boxShadow: 2 }}
              >
                {getInitials(employee.firstName, employee.lastName)}
              </Avatar>
            </Box>
            <Typography variant="h5" fontWeight={700}>
              {employee.firstName} {employee.lastName}
            </Typography>
            <Typography variant="body1" color="text.secondary" gutterBottom>
              {employee.position || 'No Position'}
            </Typography>
            <Chip
              label={employee.isActive ? 'Active' : 'Inactive'}
              color={employee.isActive ? 'success' : 'default'}
              size="small"
              sx={{ mt: 1 }}
            />
            
            <Divider sx={{ my: 3 }} />
            
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, textAlign: 'left' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Email color="action" />
                <Typography variant="body2">{employee.email}</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Phone color="action" />
                <Typography variant="body2">{employee.phone || 'Not provided'}</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Business color="action" />
                <Typography variant="body2">{employee.department || 'Not assigned'}</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Badge color="action" />
                <Typography variant="body2">Role: {employee.role}</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <SupervisorAccount color="action" />
                <Typography variant="body2">
                  Manager: {employee.manager ? `${employee.manager.firstName} ${employee.manager.lastName}` : 'None'}
                </Typography>
              </Box>
            </Box>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={8}>
          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Direct Reports ({employee.directReports?.length || 0})
              </Typography>
              {employee.directReports?.length > 0 ? (
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  {employee.directReports.map((report) => (
                    <Grid item xs={12} sm={6} key={report.id}>
                      <Box
                        sx={{
                          p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2,
                          display: 'flex', alignItems: 'center', gap: 2,
                          cursor: 'pointer', transition: 'all 0.2s',
                          '&:hover': { bgcolor: (t) => alpha(t.palette.primary.main, 0.05), borderColor: 'primary.main' }
                        }}
                        onClick={() => navigate(`/employees/${report.id}`)}
                      >
                        <Avatar sx={{ width: 32, height: 32, fontSize: '0.8rem' }}>
                          {getInitials(report.firstName, report.lastName)}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2">{report.firstName} {report.lastName}</Typography>
                          <Typography variant="caption" color="text.secondary">{report.position || 'Employee'}</Typography>
                        </Box>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              ) : (
                <Typography variant="body2" color="text.secondary">This employee has no direct reports.</Typography>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Recent Activity
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                Activity integration coming in next phase.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default EmployeeProfilePage;

import { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, Grid, MenuItem, CircularProgress, IconButton, Typography
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import userService from '../../services/userService';
import useSnackbar from '../../hooks/useSnackbar';

const ROLES = ['ADMIN', 'MANAGER', 'EMPLOYEE'];

const initialFormState = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  role: 'EMPLOYEE',
  department: '',
  position: '',
  managerId: '',
  isActive: true,
};

const EmployeeFormModal = ({ open, onClose, employee, onSuccess }) => {
  const { showSnackbar } = useSnackbar();
  const [formData, setFormData] = useState(initialFormState);
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingManagers, setFetchingManagers] = useState(false);

  const isEditMode = !!employee;

  useEffect(() => {
    if (open) {
      if (isEditMode) {
        setFormData({
          firstName: employee.firstName || '',
          lastName: employee.lastName || '',
          email: employee.email || '',
          password: '',
          role: employee.role || 'EMPLOYEE',
          department: employee.department || '',
          position: employee.position || '',
          managerId: employee.managerId || '',
          isActive: employee.isActive,
        });
      } else {
        setFormData(initialFormState);
      }
      fetchManagers();
    }
  }, [open, employee, isEditMode]);

  const fetchManagers = async () => {
    setFetchingManagers(true);
    try {
      const res = await userService.getManagers();
      setManagers(res.data);
    } catch (err) {
      showSnackbar('Failed to load managers', 'error');
    } finally {
      setFetchingManagers(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = { ...formData };
      if (!payload.password) {
        delete payload.password;
      }
      if (!payload.managerId) {
        delete payload.managerId;
      }

      if (isEditMode) {
        await userService.updateUser(employee.id, payload);
        showSnackbar('Employee updated successfully', 'success');
      } else {
        await userService.createUser(payload);
        showSnackbar('Employee created successfully', 'success');
      }
      onSuccess();
    } catch (err) {
      showSnackbar(err.response?.data?.message || 'Action failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
      <DialogTitle sx={{ m: 0, p: 2.5, pb: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" fontWeight={600}>
          {isEditMode ? 'Edit Employee' : 'Add New Employee'}
        </Typography>
        <IconButton aria-label="close" onClick={onClose} sx={{ color: 'text.secondary' }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      
      <form onSubmit={handleSubmit}>
        <DialogContent sx={{ p: 2.5 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="First Name" name="firstName" value={formData.firstName} onChange={handleChange} required />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Last Name" name="lastName" value={formData.lastName} onChange={handleChange} required />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth type="email" label="Email Address" name="email" value={formData.email} onChange={handleChange} required />
            </Grid>
            
            {!isEditMode && (
              <Grid item xs={12}>
                <TextField fullWidth type="password" label="Temporary Password" name="password" value={formData.password} onChange={handleChange} required />
              </Grid>
            )}

            <Grid item xs={12} sm={6}>
              <TextField fullWidth select label="Role" name="role" value={formData.role} onChange={handleChange} required>
                {ROLES.map((role) => (
                  <MenuItem key={role} value={role}>{role}</MenuItem>
                ))}
              </TextField>
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField fullWidth select label="Status" name="isActive" value={formData.isActive} onChange={handleChange}>
                <MenuItem value={true}>Active</MenuItem>
                <MenuItem value={false}>Inactive</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Department" name="department" value={formData.department} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Position" name="position" value={formData.position} onChange={handleChange} />
            </Grid>

            <Grid item xs={12}>
              <TextField fullWidth select label="Assign Manager" name="managerId" value={formData.managerId} onChange={handleChange} disabled={fetchingManagers} sx={{ minWidth: '15rem' }}>
                <MenuItem value=""><em>None</em></MenuItem>
                {managers.map((mgr) => (
                  <MenuItem key={mgr.id} value={mgr.id}>
                    {mgr.firstName} {mgr.lastName} ({mgr.department || 'No Dept'})
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 1 }}>
          <Button onClick={onClose} color="inherit" disabled={loading}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={loading} startIcon={loading ? <CircularProgress size={20} /> : null}>
            {isEditMode ? 'Save Changes' : 'Add Employee'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default EmployeeFormModal;

import { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Box, Card, CardContent, TextField, Button, Typography,
  InputAdornment, IconButton, CircularProgress, Alert,
  Link, Divider, MenuItem, Grid, alpha,
} from '@mui/material';
import {
  Person, Email, Lock, Visibility, VisibilityOff,
  Badge, RocketLaunch,
} from '@mui/icons-material';
import useAuth from '../hooks/useAuth';
import useSnackbar from '../hooks/useSnackbar';
import { isValidEmail } from '../utils';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register, loading, error, clearError } = useAuth();
  const { showSnackbar } = useSnackbar();
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '',
    password: '', confirmPassword: '', role: 'EMPLOYEE',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!formData.firstName.trim()) e.firstName = 'First name is required';
    if (!formData.lastName.trim()) e.lastName = 'Last name is required';
    if (!formData.email) e.email = 'Email is required';
    else if (!isValidEmail(formData.email)) e.email = 'Invalid email format';
    if (!formData.password) e.password = 'Password is required';
    else if (formData.password.length < 6) e.password = 'Min 6 characters';
    if (formData.password !== formData.confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (ev) => {
    clearError();
    setErrors((p) => ({ ...p, [ev.target.name]: '' }));
    setFormData((p) => ({ ...p, [ev.target.name]: ev.target.value }));
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    const { confirmPassword, ...submitData } = formData;
    const result = await register(submitData);
    if (result?.success) { showSnackbar('Account created! 🎉', 'success'); navigate('/dashboard'); }
  };

  const orb = (size, color, pos, dur) => ({
    position: 'absolute', width: size, height: size, borderRadius: '50%',
    background: `radial-gradient(circle, ${color}, transparent 70%)`,
    ...pos, animation: `pulse ${dur}s ease-in-out infinite`,
    '@keyframes pulse': { '0%,100%': { transform: 'scale(1)', opacity: 0.5 }, '50%': { transform: 'scale(1.15)', opacity: 0.8 } },
  });

  return (
    <Box sx={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #0F172A 0%, #1E1B4B 50%, #0F172A 100%)', position: 'relative', overflow: 'hidden', p: 2
    }}>
      <Box sx={orb(400, 'rgba(34,211,238,0.12)', { top: -80, left: -80 }, 5)} />
      <Box sx={orb(350, 'rgba(99,102,241,0.12)', { bottom: -70, right: -70 }, 4)} />

      <Card sx={{
        width: '100%', maxWidth: 520, background: (t) => alpha(t.palette.background.paper, 0.7),
        backdropFilter: 'blur(24px)', border: (t) => `1px solid ${alpha(t.palette.primary.main, 0.15)}`, position: 'relative', zIndex: 1
      }}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Box sx={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 56, height: 56,
              borderRadius: 3, background: 'linear-gradient(135deg, #6366F1, #22D3EE)', mb: 2
            }}>
              <RocketLaunch sx={{ fontSize: 28, color: '#fff' }} />
            </Box>
            <Typography variant="h4" fontWeight={800} gutterBottom>Create Account</Typography>
            <Typography variant="body2" color="text.secondary">Join Performa to track your growth</Typography>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 2 }} onClose={clearError}>{error}</Alert>}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth id="register-firstName" name="firstName" label="First Name" value={formData.firstName}
                  onChange={handleChange} error={!!errors.firstName} helperText={errors.firstName}
                  InputProps={{ startAdornment: <InputAdornment position="start"><Person sx={{ color: 'text.secondary', fontSize: 20 }} /></InputAdornment> }} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth id="register-lastName" name="lastName" label="Last Name" value={formData.lastName}
                  onChange={handleChange} error={!!errors.lastName} helperText={errors.lastName}
                  InputProps={{ startAdornment: <InputAdornment position="start"><Person sx={{ color: 'text.secondary', fontSize: 20 }} /></InputAdornment> }} />
              </Grid>
            </Grid>

            <TextField fullWidth id="register-email" name="email" label="Email" type="email" value={formData.email}
              onChange={handleChange} error={!!errors.email} helperText={errors.email} sx={{ mt: 2 }}
              InputProps={{ startAdornment: <InputAdornment position="start"><Email sx={{ color: 'text.secondary', fontSize: 20 }} /></InputAdornment> }} />

            <TextField fullWidth id="register-role" name="role" label="Role" select value={formData.role}
              onChange={handleChange} sx={{ mt: 2 }}
              InputProps={{ startAdornment: <InputAdornment position="start"><Badge sx={{ color: 'text.secondary', fontSize: 20 }} /></InputAdornment> }}>
              <MenuItem value="EMPLOYEE">Employee</MenuItem>
              <MenuItem value="MANAGER">Manager</MenuItem>
              <MenuItem value="ADMIN">Administrator</MenuItem>
            </TextField>

            <TextField fullWidth id="register-password" name="password" label="Password"
              type={showPassword ? 'text' : 'password'} value={formData.password}
              onChange={handleChange} error={!!errors.password} helperText={errors.password} sx={{ mt: 2 }}
              InputProps={{
                startAdornment: <InputAdornment position="start"><Lock sx={{ color: 'text.secondary', fontSize: 20 }} /></InputAdornment>,
                endAdornment: <InputAdornment position="end"><IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small">
                  {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}</IconButton></InputAdornment>,
              }} />

            <TextField fullWidth id="register-confirmPassword" name="confirmPassword" label="Confirm Password"
              type="password" value={formData.confirmPassword} onChange={handleChange}
              error={!!errors.confirmPassword} helperText={errors.confirmPassword} sx={{ mt: 2, mb: 3 }}
              InputProps={{ startAdornment: <InputAdornment position="start"><Lock sx={{ color: 'text.secondary', fontSize: 20 }} /></InputAdornment> }} />

            <Button id="register-submit" type="submit" fullWidth variant="contained" size="large" disabled={loading}
              sx={{
                py: 1.5, fontSize: '1rem', background: 'linear-gradient(135deg, #6366F1, #818CF8)',
                '&:hover': { background: 'linear-gradient(135deg, #4F46E5, #6366F1)' }
              }}>
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Create Account'}
            </Button>
          </Box>

          <Divider sx={{ my: 3 }}><Typography variant="caption" color="text.secondary">OR</Typography></Divider>
          <Typography variant="body2" textAlign="center" color="text.secondary">
            Already have an account?{' '}
            <Link component={RouterLink} to="/login" sx={{ color: 'primary.main', fontWeight: 600, textDecoration: 'none' }}>Sign In</Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default RegisterPage;

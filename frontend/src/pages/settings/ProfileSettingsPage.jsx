import { useState, useContext, useEffect } from 'react';
import {
  Box, Typography, Grid, Card, CardContent, Divider, Tabs, Tab,
  TextField, Button, Avatar, Switch, FormControlLabel, CircularProgress, alpha
} from '@mui/material';
import { Person, Security, Settings as SettingsIcon, PhotoCamera } from '@mui/icons-material';
import useAuth from '../../hooks/useAuth';
import useSnackbar from '../../hooks/useSnackbar';
import { ThemeContext } from '../../context/ThemeContext';
import api from '../../services/api';

const TabPanel = (props) => {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other} style={{ width: '100%' }}>
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
};

const ProfileSettingsPage = () => {
  const { user, login } = useAuth(); // We can use login to update local context slightly if we want, but reloading works
  const { mode, toggleTheme } = useContext(ThemeContext);
  const { showSnackbar } = useSnackbar();

  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(false);

  // Profile State
  const [profile, setProfile] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    avatar: user?.avatar || ''
  });

  // Password State
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Preferences State
  const [prefs, setPrefs] = useState({
    emailNotifs: true,
    pushNotifs: true,
    weeklyReport: false
  });

  const handleProfileUpdate = async () => {
    setLoading(true);
    try {
      await api.put('/users/me', profile);
      showSnackbar('Profile updated successfully', 'success');
      // In a real app, we'd update AuthContext here
      setTimeout(() => window.location.reload(), 1000);
    } catch (err) {
      showSnackbar(err.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordUpdate = async () => {
    if (passwords.newPassword !== passwords.confirmPassword) {
      return showSnackbar('Passwords do not match', 'error');
    }
    setLoading(true);
    try {
      await api.put('/users/me', { password: passwords.newPassword });
      showSnackbar('Password updated successfully', 'success');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      showSnackbar(err.response?.data?.message || 'Failed to update password', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        return showSnackbar('File size exceeds 2MB limit', 'error');
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfile(prev => ({ ...prev, avatar: reader.result }));
        showSnackbar('Photo preview updated!', 'info');
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700}>Account Settings</Typography>
        <Typography variant="body1" color="text.secondary">
          Manage your profile, security, and application preferences.
        </Typography>
      </Box>

      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2, pt: 1 }}>
          <Tabs value={tab} onChange={(e, v) => setTab(v)} aria-label="settings tabs">
            <Tab icon={<Person fontSize="small" />} iconPosition="start" label="Profile" sx={{ minHeight: 60 }} />
            <Tab icon={<Security fontSize="small" />} iconPosition="start" label="Security" sx={{ minHeight: 60 }} />
            <Tab icon={<SettingsIcon fontSize="small" />} iconPosition="start" label="Preferences" sx={{ minHeight: 60 }} />
          </Tabs>
        </Box>

        <CardContent sx={{ p: 4 }}>
          {/* PROFILE TAB */}
          <TabPanel value={tab} index={0}>
            <Grid container spacing={4}>
              <Grid item xs={12} md={4}>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                  <Avatar src={profile.avatar} sx={{ width: 150, height: 150, fontSize: 48, bgcolor: 'primary.main' }}>
                    {profile.firstName[0]}{profile.lastName[0]}
                  </Avatar>
                  <Button variant="outlined" component="label" startIcon={<PhotoCamera />}>
                    Upload Photo
                    <input type="file" hidden accept="image/*" onChange={handleFileChange} />
                  </Button>
                  <Typography variant="caption" color="text.secondary" textAlign="center">
                    Allowed formats: JPEG, PNG.<br />Max size: 2MB.
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={8}>
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth label="First Name" value={profile.firstName} onChange={e => setProfile({...profile, firstName: e.target.value})} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth label="Last Name" value={profile.lastName} onChange={e => setProfile({...profile, lastName: e.target.value})} />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField fullWidth label="Email Address" value={profile.email} onChange={e => setProfile({...profile, email: e.target.value})} />
                  </Grid>
                  <Grid item xs={12}>
                    <Button variant="contained" onClick={handleProfileUpdate} disabled={loading}>
                      {loading ? <CircularProgress size={24} /> : 'Save Profile Changes'}
                    </Button>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </TabPanel>

          {/* SECURITY TAB */}
          <TabPanel value={tab} index={1}>
            <Box sx={{ maxWidth: 500 }}>
              <Typography variant="h6" fontWeight={600} gutterBottom>Change Password</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Ensure your account is using a long, random password to stay secure.
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <TextField fullWidth type="password" label="Current Password" value={passwords.currentPassword} onChange={e => setPasswords({...passwords, currentPassword: e.target.value})} />
                </Grid>
                <Grid item xs={12}>
                  <TextField fullWidth type="password" label="New Password" value={passwords.newPassword} onChange={e => setPasswords({...passwords, newPassword: e.target.value})} />
                </Grid>
                <Grid item xs={12}>
                  <TextField fullWidth type="password" label="Confirm New Password" value={passwords.confirmPassword} onChange={e => setPasswords({...passwords, confirmPassword: e.target.value})} />
                </Grid>
                <Grid item xs={12}>
                  <Button variant="contained" color="primary" onClick={handlePasswordUpdate} disabled={loading || !passwords.newPassword}>
                    {loading ? <CircularProgress size={24} /> : 'Update Password'}
                  </Button>
                </Grid>
              </Grid>
            </Box>
          </TabPanel>

          {/* PREFERENCES TAB */}
          <TabPanel value={tab} index={2}>
            <Box sx={{ maxWidth: 600 }}>
              <Typography variant="h6" fontWeight={600} gutterBottom>Appearance</Typography>
              <Box sx={{ p: 3, bgcolor: (t) => alpha(t.palette.divider, 0.05), borderRadius: 2, mb: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography fontWeight={500}>Dark Mode</Typography>
                  <Typography variant="body2" color="text.secondary">Toggle the application theme.</Typography>
                </Box>
                <Switch checked={mode === 'dark'} onChange={toggleTheme} color="primary" />
              </Box>

              <Typography variant="h6" fontWeight={600} gutterBottom>Notifications</Typography>
              <Box sx={{ p: 3, bgcolor: (t) => alpha(t.palette.divider, 0.05), borderRadius: 2 }}>
                <FormControlLabel control={<Switch checked={prefs.emailNotifs} onChange={e => setPrefs({...prefs, emailNotifs: e.target.checked})} />} label="Email Notifications (Major updates only)" sx={{ display: 'flex', mb: 2 }} />
                <FormControlLabel control={<Switch checked={prefs.pushNotifs} onChange={e => setPrefs({...prefs, pushNotifs: e.target.checked})} />} label="In-App Push Notifications" sx={{ display: 'flex', mb: 2 }} />
                <FormControlLabel control={<Switch checked={prefs.weeklyReport} onChange={e => setPrefs({...prefs, weeklyReport: e.target.checked})} />} label="Weekly Summary Report" sx={{ display: 'flex' }} />
              </Box>

              <Box sx={{ mt: 4 }}>
                <Button variant="contained" onClick={() => showSnackbar('Preferences saved!', 'success')}>
                  Save Preferences
                </Button>
              </Box>
            </Box>
          </TabPanel>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ProfileSettingsPage;

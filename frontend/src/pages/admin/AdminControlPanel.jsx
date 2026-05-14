import { useState, useEffect } from 'react';
import {
  Box, Typography, Grid, Card, CardContent, CircularProgress,
  Tabs, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Chip, MenuItem, TextField, Button, Avatar, Select, FormControl, InputLabel
} from '@mui/material';
import { Dashboard, VpnKey, People, FormatListBulleted, Save } from '@mui/icons-material';
import adminService from '../../services/adminService';
import userService from '../../services/userService';
import useSnackbar from '../../hooks/useSnackbar';
import { getInitials, formatDistanceToNow } from '../../utils';

const TabPanel = (props) => {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other} style={{ width: '100%' }}>
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
};

const AdminControlPanel = () => {
  const { showSnackbar } = useSnackbar();
  const [tab, setTab] = useState(0);
  
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [logs, setLogs] = useState([]);
  
  // User Management State
  const [users, setUsers] = useState([]);
  const [editingAccess, setEditingAccess] = useState({});

  const fetchData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, logsRes, usersRes] = await Promise.all([
        adminService.getSystemAnalytics(),
        adminService.getActivityLogs(25),
        userService.getAllUsers({ limit: 100 }) // Fetching max 100 for panel mock
      ]);
      setAnalytics(analyticsRes.data);
      setLogs(logsRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      showSnackbar('Failed to load admin data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAccessChange = (userId, field, value) => {
    setEditingAccess(prev => ({
      ...prev,
      [userId]: {
        ...(prev[userId] || {}),
        [field]: value
      }
    }));
  };

  const handleSaveAccess = async (userId) => {
    const updates = editingAccess[userId];
    if (!updates) return;
    try {
      await adminService.updateUserAccess(userId, updates);
      showSnackbar('User access updated successfully', 'success');
      
      // Update local state
      setUsers(users.map(u => u.id === userId ? { ...u, ...updates } : u));
      
      // Clear edit state for this user
      const newEditing = { ...editingAccess };
      delete newEditing[userId];
      setEditingAccess(newEditing);
      
      // Refresh logs
      const logsRes = await adminService.getActivityLogs(25);
      setLogs(logsRes.data);
    } catch (err) {
      showSnackbar('Failed to update access', 'error');
    }
  };

  if (loading) return <Box sx={{ p: 5, textAlign: 'center' }}><CircularProgress /></Box>;
  if (!analytics) return null;

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" fontWeight={700}>Admin Control Panel</Typography>
          <Typography variant="body1" color="text.secondary">
            System administration, role management, and audit logs.
          </Typography>
        </Box>
        <Chip label="Super Admin Access" color="error" icon={<VpnKey />} />
      </Box>

      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2, pt: 1 }}>
          <Tabs value={tab} onChange={(e, v) => setTab(v)}>
            <Tab icon={<Dashboard fontSize="small" />} iconPosition="start" label="Overview & Analytics" />
            <Tab icon={<People fontSize="small" />} iconPosition="start" label="Access & Roles" />
            <Tab icon={<FormatListBulleted fontSize="small" />} iconPosition="start" label="Activity Logs" />
          </Tabs>
        </Box>

        <CardContent sx={{ p: 4 }}>
          {/* TAB 1: Analytics */}
          <TabPanel value={tab} index={0}>
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} sm={4}>
                <Card sx={{ bgcolor: 'primary.dark', color: 'white' }}>
                  <CardContent>
                    <Typography variant="h3" fontWeight={800}>{analytics.users.total}</Typography>
                    <Typography variant="subtitle1">Total Registered Users</Typography>
                    <Typography variant="caption" sx={{ opacity: 0.8 }}>{analytics.users.active} Currently Active</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Card sx={{ bgcolor: 'secondary.dark', color: 'white' }}>
                  <CardContent>
                    <Typography variant="h3" fontWeight={800}>{analytics.reviews.total}</Typography>
                    <Typography variant="subtitle1">Total Performance Reviews</Typography>
                    <Typography variant="caption" sx={{ opacity: 0.8 }}>Stored in database</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Card sx={{ bgcolor: 'success.dark', color: 'white' }}>
                  <CardContent>
                    <Typography variant="h3" fontWeight={800}>{analytics.goals.total}</Typography>
                    <Typography variant="subtitle1">Total Organizational Goals</Typography>
                    <Typography variant="caption" sx={{ opacity: 0.8 }}>{analytics.goals.active} Active / In Progress</Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </TabPanel>

          {/* TAB 2: Roles and Access */}
          <TabPanel value={tab} index={1}>
            <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
              <Table size="small">
                <TableHead sx={{ bgcolor: 'action.hover' }}>
                  <TableRow>
                    <TableCell fontWeight={600}>Employee</TableCell>
                    <TableCell fontWeight={600}>Role</TableCell>
                    <TableCell fontWeight={600}>Department</TableCell>
                    <TableCell fontWeight={600}>Account Status</TableCell>
                    <TableCell align="right" fontWeight={600}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.map(user => {
                    const isEditing = !!editingAccess[user.id];
                    const currentEdits = editingAccess[user.id] || {};
                    const role = currentEdits.role !== undefined ? currentEdits.role : user.role;
                    const dept = currentEdits.department !== undefined ? currentEdits.department : (user.department || '');
                    const active = currentEdits.isActive !== undefined ? currentEdits.isActive : user.isActive;

                    return (
                      <TableRow key={user.id} hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Avatar src={user.avatar} sx={{ width: 32, height: 32 }}>{getInitials(user.firstName, user.lastName)}</Avatar>
                            <Box>
                              <Typography variant="body2" fontWeight={600}>{user.firstName} {user.lastName}</Typography>
                              <Typography variant="caption" color="text.secondary">{user.email}</Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <FormControl size="small" sx={{ minWidth: 120 }}>
                            <Select value={role} onChange={(e) => handleAccessChange(user.id, 'role', e.target.value)}>
                              <MenuItem value="EMPLOYEE">Employee</MenuItem>
                              <MenuItem value="MANAGER">Manager</MenuItem>
                              <MenuItem value="ADMIN">Admin</MenuItem>
                            </Select>
                          </FormControl>
                        </TableCell>
                        <TableCell>
                          <TextField size="small" placeholder="Department" value={dept} onChange={(e) => handleAccessChange(user.id, 'department', e.target.value)} />
                        </TableCell>
                        <TableCell>
                          <FormControl size="small" sx={{ minWidth: 100 }}>
                            <Select value={active ? 'true' : 'false'} onChange={(e) => handleAccessChange(user.id, 'isActive', e.target.value === 'true')}>
                              <MenuItem value="true" sx={{ color: 'success.main' }}>Active</MenuItem>
                              <MenuItem value="false" sx={{ color: 'error.main' }}>Suspended</MenuItem>
                            </Select>
                          </FormControl>
                        </TableCell>
                        <TableCell align="right">
                          <Button 
                            variant="contained" 
                            size="small" 
                            startIcon={<Save />}
                            disabled={!isEditing}
                            onClick={() => handleSaveAccess(user.id)}
                          >
                            Save
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </TabPanel>

          {/* TAB 3: Activity Logs */}
          <TabPanel value={tab} index={2}>
            <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
              <Table size="small">
                <TableHead sx={{ bgcolor: 'action.hover' }}>
                  <TableRow>
                    <TableCell fontWeight={600}>Timestamp</TableCell>
                    <TableCell fontWeight={600}>Actor (User)</TableCell>
                    <TableCell fontWeight={600}>Action Event</TableCell>
                    <TableCell fontWeight={600}>Metadata / Details</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {logs.map(log => (
                    <TableRow key={log.id} hover>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        <Typography variant="caption" color="text.secondary">
                          {formatDistanceToNow(log.createdAt)} ago
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>{log.user.firstName} {log.user.lastName}</Typography>
                        <Typography variant="caption" color="text.secondary">{log.user.role}</Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={log.action} size="small" color={log.action.includes('ACCESS') ? 'error' : 'default'} />
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption" sx={{ fontFamily: 'monospace', bgcolor: 'action.hover', p: 0.5, borderRadius: 1 }}>
                          {log.details || 'N/A'}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                  {logs.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} align="center" sx={{ py: 3 }}><Typography color="text.secondary">No system logs found.</Typography></TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </TabPanel>
        </CardContent>
      </Card>
    </Box>
  );
};

export default AdminControlPanel;

import { useState, useContext, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Drawer, AppBar, Toolbar, Typography, IconButton, List, ListItem,
  ListItemButton, ListItemIcon, ListItemText, Avatar, Menu, MenuItem,
  Divider, useMediaQuery, useTheme, alpha, Badge,
} from '@mui/material';
import {
  Menu as MenuIcon, Dashboard, People, RateReview, TrendingUp, School,
  BarChart, Settings, Groups, Flag, Person, Logout, ChevronLeft,
  NotificationsNone, LightMode, DarkMode
} from '@mui/icons-material';
import useAuth from '../hooks/useAuth';
import Logo from '../components/common/Logo';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { NAV_ITEMS } from '../constants';
import { getInitials } from '../utils';
import { ThemeContext } from '../context/ThemeContext';
import notificationService from '../services/notificationService';

const DRAWER_WIDTH = 260;
const iconMap = { Dashboard, People, RateReview, School, BarChart, Settings, Groups, TrendingUp, Flag, Person };

const MainLayout = () => {
  const theme = useTheme();
  const { mode, toggleTheme } = useContext(ThemeContext);
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(!isMobile);
  const [anchorEl, setAnchorEl] = useState(null);
  const [notifAnchorEl, setNotifAnchorEl] = useState(null);
  
  const [notifications, setNotifications] = useState([]);
  const unreadCount = notifications.filter(n => !n.isRead).length;

  useEffect(() => {
    if (user) {
      notificationService.getMyNotifications()
        .then(res => setNotifications(res.data))
        .catch(() => {});
      notificationService.triggerReminders().catch(() => {});
    }
  }, [user]);

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {}
  };

  const handleNotificationClick = async (notif) => {
    try {
      if (!notif.isRead) {
        await notificationService.markAsRead(notif.id);
        setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, isRead: true } : n));
      }
      setNotifAnchorEl(null);
      if (notif.link) navigate(notif.link);
    } catch (err) {}
  };

  const navItems = NAV_ITEMS[user?.role] || NAV_ITEMS.EMPLOYEE;

  const handleLogout = async () => {
    setAnchorEl(null);
    await logout();
    navigate('/login');
  };

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Logo size="small" />
        {isMobile && <IconButton onClick={() => setDrawerOpen(false)}><ChevronLeft /></IconButton>}
      </Box>
      <Divider sx={{ borderColor: (t) => alpha(t.palette.divider, 0.1) }} />
      <List sx={{ flex: 1, px: 1.5, py: 2, overflowY: 'auto' }}>
        {navItems.map((item) => {
          const Icon = iconMap[item.icon] || Dashboard;
          const active = location.pathname.startsWith(item.path);
          return (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => { navigate(item.path); isMobile && setDrawerOpen(false); }}
                sx={{
                  borderRadius: 2, py: 1.2,
                  background: active ? alpha(theme.palette.primary.main, 0.15) : 'transparent',
                  color: active ? theme.palette.primary.main : 'text.secondary',
                  '&:hover': { background: alpha(theme.palette.primary.main, 0.1) },
                }}
              >
                <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}><Icon fontSize="small" /></ListItemIcon>
                <ListItemText primary={item.label} primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: active ? 600 : 500 }} />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
      <Divider sx={{ borderColor: (t) => alpha(t.palette.divider, 0.1) }} />
      <Box sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5, borderRadius: 2,
          background: (t) => alpha(t.palette.primary.main, 0.08) }}>
          <Avatar sx={{ width: 36, height: 36, fontSize: 14, background: 'linear-gradient(135deg, #6366F1, #22D3EE)' }}>
            {getInitials(user?.firstName, user?.lastName)}
          </Avatar>
          <Box sx={{ overflow: 'hidden' }}>
            <Typography variant="body2" fontWeight={600} noWrap>{user?.firstName} {user?.lastName}</Typography>
            <Typography variant="caption" color="text.secondary" noWrap sx={{ textTransform: 'capitalize' }}>
              {user?.role?.toLowerCase()}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Drawer
        variant={isMobile ? 'temporary' : 'persistent'}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        sx={{
          width: drawerOpen ? DRAWER_WIDTH : 0, flexShrink: 0,
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box', borderRight: 'none', boxShadow: theme.shadows[1] },
          transition: theme.transitions.create('width', { easing: theme.transitions.easing.sharp, duration: theme.transitions.duration.enteringScreen }),
        }}
      >
        {drawerContent}
      </Drawer>

      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <AppBar position="sticky" elevation={0} sx={{ bgcolor: alpha(theme.palette.background.paper, 0.8), backdropFilter: 'blur(10px)', color: 'text.primary', borderBottom: `1px solid ${theme.palette.divider}` }}>
          <Toolbar>
            <IconButton edge="start" onClick={() => setDrawerOpen(!drawerOpen)} sx={{ mr: 2 }}>
              <MenuIcon />
            </IconButton>
            <Box sx={{ flex: 1 }} />
            
            {/* Theme Toggle */}
            <IconButton onClick={toggleTheme} sx={{ mr: 1 }}>
              {mode === 'dark' ? <LightMode fontSize="small" /> : <DarkMode fontSize="small" />}
            </IconButton>

            {/* Notifications */}
            <IconButton onClick={(e) => setNotifAnchorEl(e.currentTarget)} sx={{ mr: 2 }}>
              <Badge badgeContent={unreadCount} color="error" variant={unreadCount > 0 ? "standard" : "dot"}>
                <NotificationsNone fontSize="small" />
              </Badge>
            </IconButton>
            <Menu anchorEl={notifAnchorEl} open={!!notifAnchorEl} onClose={() => setNotifAnchorEl(null)}
              PaperProps={{ sx: { mt: 1.5, minWidth: 320, maxWidth: 360, borderRadius: 2, p: 2, maxHeight: 400 } }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="subtitle2" fontWeight={600}>Notifications</Typography>
                {unreadCount > 0 && (
                  <Typography variant="caption" color="primary" sx={{ cursor: 'pointer', fontWeight: 600 }} onClick={handleMarkAllRead}>
                    Mark all read
                  </Typography>
                )}
              </Box>
              <Divider sx={{ mb: 1 }} />
              {notifications.length === 0 ? (
                <Typography variant="body2" color="text.secondary" textAlign="center" py={2}>
                  No new notifications.
                </Typography>
              ) : (
                <List sx={{ p: 0 }}>
                  {notifications.map(notif => (
                    <ListItem 
                      key={notif.id} 
                      button 
                      onClick={() => handleNotificationClick(notif)}
                      sx={{ 
                        borderRadius: 1, mb: 0.5,
                        bgcolor: notif.isRead ? 'transparent' : alpha(theme.palette.primary.main, 0.05) 
                      }}
                    >
                      <ListItemText 
                        primary={<Typography variant="body2" fontWeight={notif.isRead ? 400 : 600}>{notif.title}</Typography>}
                        secondary={
                          <Box component="span" sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>{notif.message}</Typography>
                            <Typography variant="caption" color="primary" sx={{ mt: 0.5 }}>{new Date(notif.createdAt).toLocaleDateString()}</Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </Menu>

            {/* User Profile */}
            <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ p: 0 }}>
              <Avatar sx={{ width: 36, height: 36, fontSize: 14, background: 'linear-gradient(135deg, #6366F1, #22D3EE)', border: `2px solid ${theme.palette.background.paper}` }}>
                {getInitials(user?.firstName, user?.lastName)}
              </Avatar>
            </IconButton>
            <Menu anchorEl={anchorEl} open={!!anchorEl} onClose={() => setAnchorEl(null)}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              PaperProps={{ sx: { mt: 1.5, minWidth: 200, borderRadius: 2 } }}>
              <Box sx={{ px: 2, py: 1.5 }}>
                <Typography variant="subtitle1" fontWeight={600}>{user?.firstName} {user?.lastName}</Typography>
                <Typography variant="body2" color="text.secondary" noWrap>{user?.email}</Typography>
              </Box>
              <Divider />
              <MenuItem onClick={() => { setAnchorEl(null); navigate('/profile'); }} sx={{ py: 1.5 }}>
                <ListItemIcon><Person fontSize="small" /></ListItemIcon>My Profile
              </MenuItem>
              <Divider />
              <MenuItem onClick={handleLogout} sx={{ py: 1.5, color: 'error.main' }}>
                <ListItemIcon><Logout fontSize="small" color="error" /></ListItemIcon>Logout
              </MenuItem>
            </Menu>
          </Toolbar>
        </AppBar>

        <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, sm: 3, md: 4 }, maxWidth: 1400, mx: 'auto', width: '100%' }}>
          <Breadcrumbs />
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default MainLayout;

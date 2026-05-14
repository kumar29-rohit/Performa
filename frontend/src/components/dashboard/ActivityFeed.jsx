import { Card, CardContent, Typography, Box, Avatar, Divider, Skeleton } from '@mui/material';
import { getInitials, formatDate } from '../../utils';

const ActivityFeed = ({ activities, loading = false }) => {
  if (loading) {
    return (
      <Card sx={{ height: '100%' }}>
        <CardContent sx={{ p: 3 }}>
          <Skeleton variant="text" width="40%" height={32} sx={{ mb: 2 }} />
          {[1, 2, 3].map((i) => (
            <Box key={i} sx={{ display: 'flex', gap: 2, mb: 3 }}>
              <Skeleton variant="circular" width={40} height={40} />
              <Box sx={{ flex: 1 }}>
                <Skeleton variant="text" width="90%" />
                <Skeleton variant="text" width="30%" />
              </Box>
            </Box>
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="h6" fontWeight={600} gutterBottom>
          Recent Activity
        </Typography>
        <Box sx={{ mt: 2 }}>
          {activities?.length > 0 ? (
            activities.map((activity, index) => (
              <Box key={activity.id}>
                <Box sx={{ display: 'flex', gap: 2, py: 2 }}>
                  <Avatar sx={{ bgcolor: 'primary.main', width: 40, height: 40, fontSize: '0.9rem' }}>
                    {getInitials(activity.userFirstName, activity.userLastName)}
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2" color="text.primary">
                      <strong>{activity.userFirstName} {activity.userLastName}</strong> {activity.action}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatDate(activity.createdAt)}
                    </Typography>
                  </Box>
                </Box>
                {index < activities.length - 1 && <Divider />}
              </Box>
            ))
          ) : (
            <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
              No recent activity to show.
            </Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default ActivityFeed;

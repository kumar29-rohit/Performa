import { Card, CardContent, Typography, Box, alpha, Skeleton } from '@mui/material';

const StatCard = ({ title, value, icon, color, trend, trendValue, loading = false }) => {
  if (loading) {
    return (
      <Card sx={{ height: '100%' }}>
        <CardContent>
          <Skeleton variant="text" width="60%" />
          <Skeleton variant="rectangular" height={40} width="40%" sx={{ my: 1 }} />
          <Skeleton variant="text" width="50%" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={{ height: '100%', position: 'relative', overflow: 'hidden' }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom fontWeight={500}>
              {title}
            </Typography>
            <Typography variant="h4" fontWeight={700}>
              {value}
            </Typography>
            {trend && trendValue && (
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 1, gap: 0.5 }}>
                <Typography
                  variant="caption"
                  fontWeight={600}
                  color={trend === 'up' ? 'success.main' : trend === 'down' ? 'error.main' : 'text.secondary'}
                >
                  {trend === 'up' ? '↑' : trend === 'down' ? '↓' : ''} {trendValue}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  vs last month
                </Typography>
              </Box>
            )}
          </Box>
          <Box
            sx={{
              p: 1.5,
              borderRadius: 2,
              background: alpha(color || '#6366F1', 0.15),
              color: color || '#6366F1',
              display: 'flex',
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
      <Box sx={{ height: 4, background: `linear-gradient(90deg, ${color || '#6366F1'}, transparent)`, position: 'absolute', bottom: 0, left: 0, right: 0 }} />
    </Card>
  );
};

export default StatCard;

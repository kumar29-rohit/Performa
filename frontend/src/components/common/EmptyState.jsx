import { Box, Typography, alpha } from '@mui/material';

const EmptyState = ({ icon: Icon, title, description }) => {
  return (
    <Box sx={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      p: 5, 
      textAlign: 'center',
      minHeight: 300
    }}>
      <Box sx={{ 
        width: 80, 
        height: 80, 
        borderRadius: '50%', 
        bgcolor: (t) => alpha(t.palette.primary.main, 0.1), 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        mb: 2
      }}>
        {Icon && <Icon sx={{ fontSize: 40, color: 'primary.main' }} />}
      </Box>
      <Typography variant="h6" fontWeight={700} gutterBottom>
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 400 }}>
        {description}
      </Typography>
    </Box>
  );
};

export default EmptyState;

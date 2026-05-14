import { Box, Typography, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { Error } from '@mui/icons-material';

const NotFoundPage = () => {
  const navigate = useNavigate();
  return (
    <Box sx={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      height: '100vh',
      textAlign: 'center',
      p: 3
    }}>
      <Error sx={{ fontSize: 100, color: 'text.secondary', mb: 2, opacity: 0.5 }} />
      <Typography variant="h1" fontWeight={900} color="primary" gutterBottom>
        404
      </Typography>
      <Typography variant="h5" fontWeight={600} gutterBottom>
        Page Not Found
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 500, mb: 4 }}>
        The page you are looking for doesn't exist or has been moved. Let's get you back on track.
      </Typography>
      <Button variant="contained" size="large" onClick={() => navigate('/')}>
        Back to Dashboard
      </Button>
    </Box>
  );
};

export default NotFoundPage;

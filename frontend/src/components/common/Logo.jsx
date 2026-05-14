import { Box, Typography } from '@mui/material';
import { RocketLaunch } from '@mui/icons-material';

const Logo = ({ size = 'medium' }) => {
  const sizes = { small: { icon: 20, font: 'h6' }, medium: { icon: 28, font: 'h5' }, large: { icon: 36, font: 'h4' } };
  const s = sizes[size] || sizes.medium;

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <Box sx={{
        display: 'flex', alignItems: 'center', justifyContent: 'center', width: s.icon + 16, height: s.icon + 16,
        borderRadius: 2, background: 'linear-gradient(135deg, #6366F1, #22D3EE)'
      }}>
        <RocketLaunch sx={{ fontSize: s.icon, color: '#fff' }} />
      </Box>
      <Typography variant={s.font} fontWeight={800}
        sx={{ background: 'linear-gradient(135deg, #F1F5F9, #22D3EE)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
        Performa
      </Typography>
    </Box>
  );
};

export default Logo;

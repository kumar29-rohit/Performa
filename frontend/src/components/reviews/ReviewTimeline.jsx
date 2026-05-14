import { Typography, Paper, Box, alpha } from '@mui/material';
import { Create, Edit, CheckCircle, AssignmentInd } from '@mui/icons-material';
import { formatDate } from '../../utils';

const getStatusConfig = (status) => {
  switch (status) {
    case 'DRAFT': return { icon: <Create fontSize="small" />, color: 'primary', label: 'Draft Created' };
    case 'SELF_REVIEW_PENDING': return { icon: <AssignmentInd fontSize="small" />, color: 'warning', label: 'Pending Self Review' };
    case 'MANAGER_REVIEW_PENDING': return { icon: <Edit fontSize="small" />, color: 'info', label: 'Pending Manager Review' };
    case 'COMPLETED': return { icon: <CheckCircle fontSize="small" />, color: 'success', label: 'Review Completed' };
    default: return { icon: <Create fontSize="small" />, color: 'grey', label: 'Unknown Status' };
  }
};

const ReviewTimeline = ({ review }) => {
  const statuses = [
    { status: 'DRAFT', date: review.createdAt },
    { status: 'SELF_REVIEW_PENDING', date: review.selfReview ? review.updatedAt : null },
    { status: 'MANAGER_REVIEW_PENDING', date: review.managerReview ? review.updatedAt : null },
    { status: 'COMPLETED', date: review.status === 'COMPLETED' ? review.updatedAt : null },
  ];

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h6" fontWeight={600} gutterBottom>Review Progress</Typography>
      
      <Box sx={{ display: 'flex', flexDirection: 'column', mt: 3 }}>
        {statuses.map((item, index) => {
          const config = getStatusConfig(item.status);
          const isComplete = !!item.date;
          const isCurrent = review.status === item.status;

          return (
            <Box key={index} sx={{ display: 'flex', gap: 2, position: 'relative', pb: index < statuses.length - 1 ? 3 : 0 }}>
              {/* Connector Line */}
              {index < statuses.length - 1 && (
                <Box
                  sx={{
                    position: 'absolute',
                    left: 15,
                    top: 30,
                    bottom: -10,
                    width: 2,
                    bgcolor: 'divider',
                    zIndex: 0
                  }}
                />
              )}
              
              {/* Timeline Dot */}
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: isComplete || isCurrent ? `${config.color}.main` : 'background.paper',
                  color: isComplete || isCurrent ? `${config.color}.contrastText` : 'text.disabled',
                  border: '2px solid',
                  borderColor: isComplete || isCurrent ? `${config.color}.main` : 'divider',
                  zIndex: 1
                }}
              >
                {config.icon}
              </Box>

              {/* Content Box */}
              <Box sx={{ flex: 1, pt: 0.5 }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    bgcolor: (t) => isCurrent ? alpha(t.palette[config.color].main, 0.1) : 'background.paper',
                    border: '1px solid',
                    borderColor: isCurrent ? `${config.color}.main` : 'divider',
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    fontWeight={600}
                    color={isComplete || isCurrent ? 'text.primary' : 'text.secondary'}
                  >
                    {config.label}
                  </Typography>
                  {isComplete && (
                    <Typography variant="caption" color="text.secondary">
                      {formatDate(item.date)}
                    </Typography>
                  )}
                </Paper>
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export default ReviewTimeline;

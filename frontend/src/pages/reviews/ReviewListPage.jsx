import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Card, Typography, Button, TextField, InputAdornment, Table,
  TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination,
  IconButton, Chip, Tooltip, CircularProgress, alpha, MenuItem
} from '@mui/material';
import { Search, Add as AddIcon, Edit as EditIcon, Visibility as ViewIcon } from '@mui/icons-material';
import reviewService from '../../services/reviewService';
import useAuth from '../../hooks/useAuth';
import useSnackbar from '../../hooks/useSnackbar';
import { formatDate } from '../../utils';

const ReviewListPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showSnackbar } = useSnackbar();

  const [reviews, setReviews] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  // Filters
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await reviewService.getAllReviews({
        page: page + 1,
        limit: rowsPerPage,
        type: typeFilter,
        status: statusFilter,
      });
      setReviews(res.data);
      setTotal(res.meta.total);
    } catch (err) {
      showSnackbar('Failed to fetch reviews', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, typeFilter, statusFilter, showSnackbar]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight={700}>Performance Reviews</Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
            Manage performance evaluations and self-reviews.
          </Typography>
        </Box>
        {user?.role !== 'EMPLOYEE' && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/reviews/new')}>
            Create Review
          </Button>
        )}
      </Box>

      <Card sx={{ mb: 4 }}>
        <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <TextField
            select
            label="Type"
            value={typeFilter}
            onChange={(e) => { setTypeFilter(e.target.value); setPage(0); }}
            sx={{ minWidth: 150 }}
            size="small"
          >
            <MenuItem value="">All Types</MenuItem>
            <MenuItem value="QUARTERLY">Quarterly</MenuItem>
            <MenuItem value="ANNUAL">Annual</MenuItem>
            <MenuItem value="PROBATION">Probation</MenuItem>
            <MenuItem value="PROJECT">Project</MenuItem>
          </TextField>

          <TextField
            select
            label="Status"
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}
            sx={{ minWidth: 200 }}
            size="small"
          >
            <MenuItem value="">All Statuses</MenuItem>
            <MenuItem value="DRAFT">Draft</MenuItem>
            <MenuItem value="SELF_REVIEW_PENDING">Pending Self Review</MenuItem>
            <MenuItem value="MANAGER_REVIEW_PENDING">Pending Manager</MenuItem>
            <MenuItem value="COMPLETED">Completed</MenuItem>
          </TextField>
        </Box>

        <TableContainer>
          <Table sx={{ minWidth: 800 }}>
            <TableHead sx={{ bgcolor: (t) => alpha(t.palette.divider, 0.05) }}>
              <TableRow>
                <TableCell>Title</TableCell>
                <TableCell>Employee</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Period</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 5 }}><CircularProgress /></TableCell>
                </TableRow>
              ) : reviews.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                    <Typography color="text.secondary">No reviews found.</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                reviews.map((rev) => (
                  <TableRow key={rev.id} hover>
                    <TableCell>
                      <Typography variant="subtitle2" fontWeight={600}>{rev.title}</Typography>
                    </TableCell>
                    <TableCell>
                      {rev.employee.firstName} {rev.employee.lastName}
                    </TableCell>
                    <TableCell>
                      <Chip label={rev.type} size="small" variant="outlined" color="primary" />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{formatDate(rev.periodStart)} - {formatDate(rev.periodEnd)}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={rev.status.replace(/_/g, ' ')}
                        size="small"
                        color={
                          rev.status === 'COMPLETED' ? 'success' :
                          rev.status === 'DRAFT' ? 'default' : 'warning'
                        }
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="View / Edit">
                        <IconButton size="small" onClick={() => navigate(`/reviews/${rev.id}`)} color="primary">
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
        />
      </Card>
    </Box>
  );
};

// Fix missing icon import quickly inline
import { Visibility as VisibilityIcon } from '@mui/icons-material';

export default ReviewListPage;

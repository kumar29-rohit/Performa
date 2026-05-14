import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Card, Typography, Button, TextField, InputAdornment, Table,
  TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination,
  IconButton, Chip, Avatar, Tooltip, CircularProgress, alpha, MenuItem
} from '@mui/material';
import {
  Search, Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon,
  Visibility as ViewIcon, FilterList, People
} from '@mui/icons-material';
import userService from '../../services/userService';
import useSnackbar from '../../hooks/useSnackbar';
import { getInitials } from '../../utils';
import useAuth from '../../hooks/useAuth';
import EmployeeFormModal from '../../components/employees/EmployeeFormModal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';

const EmployeeListPage = () => {
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const isManager = user?.role === 'MANAGER';

  const [employees, setEmployees] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  
  // Pagination & Filters
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filters, setFilters] = useState({ department: '', skill: '', role: '', managerId: '' });
  const [showFilters, setShowFilters] = useState(false);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(0); // reset to first page on search
    }, 500);
    return () => clearTimeout(handler);
  }, [search]);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const res = await userService.getAllUsers({
        page: page + 1,
        limit: rowsPerPage,
        search: debouncedSearch,
        department: filters.department || undefined,
        skill: filters.skill || undefined,
        role: filters.role || undefined,
        managerId: filters.managerId || undefined,
      });
      setEmployees(res.data);
      setTotal(res.meta.total);
    } catch (err) {
      showSnackbar('Failed to fetch employees', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, debouncedSearch, filters, showSnackbar]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const [deleteId, setDeleteId] = useState(null);

  const confirmDelete = (id) => setDeleteId(id);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await userService.deleteUser(deleteId);
      showSnackbar('Employee deleted successfully', 'success');
      fetchEmployees();
    } catch (err) {
      showSnackbar('Failed to delete employee', 'error');
    } finally {
      setDeleteId(null);
    }
  };

  const openAddModal = () => {
    setSelectedEmployee(null);
    setModalOpen(true);
  };

  const openEditModal = (employee) => {
    setSelectedEmployee(employee);
    setModalOpen(true);
  };

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight={700}>Employees</Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
            Manage your organization's workforce.
          </Typography>
        </Box>
        {isAdmin && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={openAddModal}>
            Add Employee
          </Button>
        )}
      </Box>

      <Card sx={{ mb: 4 }}>
        <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <TextField
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ minWidth: 300, flexGrow: 1 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search color="action" />
                </InputAdornment>
              ),
            }}
          />
          <Button variant={showFilters ? 'contained' : 'outlined'} startIcon={<FilterList />} onClick={() => setShowFilters(!showFilters)}>
            Filters
          </Button>
        </Box>

        {showFilters && (
          <Box sx={{ p: 2, pt: 0, display: 'flex', gap: 2, flexWrap: 'wrap', bgcolor: (t) => alpha(t.palette.divider, 0.02), borderBottom: '1px solid', borderColor: 'divider' }}>
            <TextField label="Department" size="small" value={filters.department} onChange={e => { setFilters(p => ({ ...p, department: e.target.value })); setPage(0); }} />
            <TextField select label="Role" size="small" value={filters.role} onChange={e => { setFilters(p => ({ ...p, role: e.target.value })); setPage(0); }} sx={{ minWidth: 150 }}>
              <MenuItem value="">All Roles</MenuItem>
              <MenuItem value="ADMIN">Admin</MenuItem>
              <MenuItem value="MANAGER">Manager</MenuItem>
              <MenuItem value="EMPLOYEE">Employee</MenuItem>
            </TextField>
            {isManager && (
              <Button 
                variant={filters.managerId ? 'contained' : 'outlined'} 
                color="secondary"
                size="small"
                onClick={() => { setFilters(p => ({ ...p, managerId: p.managerId ? '' : user.id })); setPage(0); }}
              >
                {filters.managerId ? 'All Employees' : 'My Reports Only'}
              </Button>
            )}
            <Button size="small" color="inherit" onClick={() => { setFilters({ department: '', skill: '', role: '', managerId: '' }); setPage(0); }}>
              Clear
            </Button>
          </Box>
        )}

        <TableContainer>
          <Table sx={{ minWidth: 800 }}>
            <TableHead sx={{ bgcolor: (t) => alpha(t.palette.divider, 0.05) }}>
              <TableRow>
                <TableCell>Employee</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Department</TableCell>
                <TableCell>Manager</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              ) : employees.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 5, borderBottom: 'none' }}>
                    <EmptyState title="No employees found" description="Try adjusting your search or filter criteria to find what you're looking for." icon={People} />
                  </TableCell>
                </TableRow>
              ) : (
                employees.map((emp) => (
                  <TableRow key={emp.id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar src={emp.avatar} sx={{ bgcolor: 'primary.main', width: 40, height: 40 }}>
                          {getInitials(emp.firstName, emp.lastName)}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2" fontWeight={600}>
                            {emp.firstName} {emp.lastName}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {emp.email}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={emp.role}
                        size="small"
                        color={emp.role === 'ADMIN' ? 'error' : emp.role === 'MANAGER' ? 'info' : 'default'}
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{emp.department || '-'}</Typography>
                      <Typography variant="caption" color="text.secondary">{emp.position}</Typography>
                    </TableCell>
                    <TableCell>
                      {emp.manager ? `${emp.manager.firstName} ${emp.manager.lastName}` : '-'}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={emp.isActive ? 'Active' : 'Inactive'}
                        size="small"
                        color={emp.isActive ? 'success' : 'default'}
                        sx={{ borderRadius: 1 }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="View Profile">
                        <IconButton size="small" onClick={() => navigate(`/employees/${emp.id}`)} color="primary">
                          <ViewIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      {isAdmin && (
                        <>
                          <Tooltip title="Edit">
                            <IconButton size="small" onClick={() => openEditModal(emp)} color="info">
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete">
                            <IconButton size="small" onClick={() => confirmDelete(emp.id)} color="error">
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </>
                      )}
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
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
        />
      </Card>

      <EmployeeFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        employee={selectedEmployee}
        onSuccess={() => {
          setModalOpen(false);
          fetchEmployees();
        }}
      />

      <ConfirmDialog 
        open={!!deleteId} 
        title="Delete Employee" 
        content="Are you sure you want to delete this employee? This action cannot be undone and will cascade delete their goals and reviews." 
        onClose={() => setDeleteId(null)} 
        onConfirm={handleDelete} 
      />
    </Box>
  );
};

export default EmployeeListPage;

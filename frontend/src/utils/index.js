// ============================================================
// Utility functions — validation, formatting, etc.
// ============================================================

/**
 * Format a date string for display.
 */
export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Get user initials from first and last name.
 */
export const getInitials = (firstName, lastName) => {
  return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
};

/**
 * Validate email format.
 */
export const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

/**
 * Get role display label.
 */
export const getRoleLabel = (role) => {
  const labels = {
    ADMIN: 'Administrator',
    MANAGER: 'Manager',
    EMPLOYEE: 'Employee',
  };
  return labels[role] || role;
};

/**
 * Get role chip color.
 */
export const getRoleColor = (role) => {
  const colors = {
    ADMIN: 'error',
    MANAGER: 'warning',
    EMPLOYEE: 'info',
  };
  return colors[role] || 'default';
};

/**
 * Truncate text to a given length.
 */
export const truncate = (text, maxLength = 100) => {
  if (!text || text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
};

/**
 * Format relative time distance.
 */
export const formatDistanceToNow = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);
  
  if (diffInSeconds < 60) return `${diffInSeconds}s`;
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`;
  return `${Math.floor(diffInSeconds / 86400)}d`;
};

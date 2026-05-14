// ============================================================
// Frontend constants — roles, storage keys, nav items.
// ============================================================

export const ROLES = {
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  EMPLOYEE: 'EMPLOYEE',
};

export const STORAGE_KEYS = {
  TOKEN: 'performai_token',
  USER: 'performai_user',
};

export const NAV_ITEMS = {
  ADMIN: [
    { label: 'Dashboard', path: '/dashboard', icon: 'Dashboard' },
    { label: 'Employees', path: '/employees', icon: 'People' },
    { label: 'Reviews', path: '/reviews', icon: 'RateReview' },
    { label: 'Training', path: '/training/catalog', icon: 'School' },
    { label: 'Reports', path: '/analytics/dashboard', icon: 'BarChart' },
    { label: 'Admin Panel', path: '/admin/panel', icon: 'Settings' },
  ],
  MANAGER: [
    { label: 'Dashboard', path: '/dashboard', icon: 'Dashboard' },
    { label: 'My Team', path: '/employees', icon: 'Groups' },
    { label: 'Reviews', path: '/reviews', icon: 'RateReview' },
    { label: 'Development', path: '/training/my-plan', icon: 'TrendingUp' },
    { label: 'Training', path: '/training/catalog', icon: 'School' },
  ],
  EMPLOYEE: [
    { label: 'Dashboard', path: '/dashboard', icon: 'Dashboard' },
    { label: 'My Reviews', path: '/reviews', icon: 'RateReview' },
    { label: 'My Goals', path: '/goals', icon: 'Flag' },
    { label: 'Training', path: '/training/catalog', icon: 'School' },
    { label: 'Profile', path: '/profile', icon: 'Person' },
  ],
};

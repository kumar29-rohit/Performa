// ============================================================
// AuthContext — global authentication state management.
// Provides user, token, login/logout/register actions,
// and loading state to the entire application.
// ============================================================
import { createContext, useState, useEffect, useCallback, useMemo } from 'react';
import { loginUser, registerUser, getCurrentUser, logoutUser } from '../services/authService';
import { STORAGE_KEYS } from '../constants';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem(STORAGE_KEYS.TOKEN));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch current user on mount if token exists
  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          const response = await getCurrentUser();
          setUser(response.data);
        } catch (err) {
          console.error('Auth init failed:', err);
          // Token is invalid/expired — clear it
          localStorage.removeItem(STORAGE_KEYS.TOKEN);
          localStorage.removeItem(STORAGE_KEYS.USER);
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, [token]);

  // Login action
  const login = useCallback(async (credentials) => {
    try {
      setError(null);
      setLoading(true);
      const response = await loginUser(credentials);

      if (response.success) {
        const { token: newToken, user: userData } = response.data;
        localStorage.setItem(STORAGE_KEYS.TOKEN, newToken);
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
        setToken(newToken);
        setUser(userData);
        return { success: true };
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed. Please try again.';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  // Register action
  const register = useCallback(async (userData) => {
    try {
      setError(null);
      setLoading(true);
      const response = await registerUser(userData);

      if (response.success) {
        const { token: newToken, user: newUser } = response.data;
        localStorage.setItem(STORAGE_KEYS.TOKEN, newToken);
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(newUser));
        setToken(newToken);
        setUser(newUser);
        return { success: true };
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed. Please try again.';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  // Logout action
  const logout = useCallback(async () => {
    await logoutUser();
    setToken(null);
    setUser(null);
    setError(null);
  }, []);

  // Clear error
  const clearError = useCallback(() => setError(null), []);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      error,
      isAuthenticated: !!user && !!token,
      login,
      register,
      logout,
      clearError,
    }),
    [user, token, loading, error, login, register, logout, clearError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;

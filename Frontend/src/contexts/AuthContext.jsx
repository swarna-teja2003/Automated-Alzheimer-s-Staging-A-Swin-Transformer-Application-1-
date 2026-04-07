import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Configure axios defaults
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
axios.defaults.baseURL = API_BASE_URL;

// Add request interceptor to include token
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle token expiration
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only redirect on 401 if we're not on the login page and have a token
    if (error.response?.status === 401 && window.location.pathname !== '/login' && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check if user is logged in on app start
  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (token && savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
        // Verify token is still valid
        verifyToken();
      } catch (error) {
        console.error('Error parsing saved user:', error);
        logout();
      }
    }
    setLoading(false);
  }, []);

  const verifyToken = async () => {
    try {
      const response = await axios.get('/auth/me');
      if (response.data.success) {
        setUser(response.data.user);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
    } catch (error) {
      console.error('Token verification failed:', error);
      logout();
    }
  };

  const login = async (email, password, showToast = true) => {
    try {
      const response = await axios.post('/auth/login', { email, password }, {
        timeout: 10000 // 10 second timeout
      });
      
      if (response.data.success) {
        const { token, user } = response.data;
        
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        setUser(user);
        
        if (showToast) {
          toast.success(`Welcome back, ${user.name}! 🎉`);
        }
        return { success: true, user };
      } else {
        const message = response.data.message || 'Login failed. Please try again.';
        if (showToast) {
          toast.error(`🔒 ${message}`);
        }
        return { success: false, message };
      }
    } catch (error) {
      console.error('Login error:', error);
      let message = 'Login failed. Please try again.';
      
      if (error.code === 'ECONNABORTED') {
        message = 'Request timeout. Please check your connection and try again.';
      } else if (error.response?.status === 401) {
        message = 'Invalid credentials. Please check your email and password.';
      } else if (error.response?.status === 404) {
        message = 'Account not found. Please check your email or register.';
      } else if (error.response?.status === 403) {
        message = 'Account is disabled. Please contact support.';
      } else if (error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.code === 'NETWORK_ERROR' || !error.response) {
        message = 'Network error. Please check your connection.';
      }
      
      if (showToast) {
        toast.error(`🔒 ${message}`);
      }
      return { success: false, message };
    }
  };

  const register = async (userData) => {
    try {
      setLoading(true);
      const response = await axios.post('/auth/register', userData);
      
      if (response.data.success) {
        const { token, user } = response.data;
        
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        setUser(user);
        
        toast.success(`🎉 Welcome to HealthCare, ${user.name}!`);
        return { success: true, user };
      }
    } catch (error) {
      let message = 'Registration failed. Please try again.';
      
      if (error.response?.status === 409) {
        message = '📧 Email already exists. Please use a different email or login.';
      } else if (error.response?.status === 400) {
        message = '⚠️ Invalid information. Please check all fields.';
      } else if (error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.code === 'NETWORK_ERROR') {
        message = '🌐 Network error. Please check your connection.';
      }
      
      toast.error(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    const userName = user?.name || 'User';
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    toast.success(`👋 Goodbye, ${userName}! See you soon.`);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateUser,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isDoctor: user?.role === 'doctor',
    isPatient: user?.role === 'patient'
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
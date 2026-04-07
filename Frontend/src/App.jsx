import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Components
import Layout from './components/Layout/Layout';
import HomePage from './pages/Home/HomePage';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import LoadingSpinner from './components/UI/LoadingSpinner';

// Pages
import AdminDashboard from './pages/Admin/Dashboard';
import AdminUsers from './pages/Admin/Users';
import AdminAppointments from './pages/Admin/Appointments';

import DoctorDashboard from './pages/Doctor/Dashboard';
import DoctorAppointments from './pages/Doctor/Appointments';
import DoctorPatients from './pages/Doctor/Patients';
import DiseasePrediction from './pages/Doctor/DiseasePrediction';

import PatientDashboard from './pages/Patient/Dashboard';
import PatientAppointments from './pages/Patient/Appointments';
import BookAppointment from './pages/Patient/BookAppointment';
import PatientReports from './pages/Patient/Reports';

import ChatSupport from './pages/Chat/ChatSupport';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

// Public Route Component (redirect if already logged in)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (user) {
    // Redirect based on user role
    switch (user.role) {
      case 'admin':
        return <Navigate to="/admin/dashboard" replace />;
      case 'doctor':
        return <Navigate to="/doctor/dashboard" replace />;
      case 'patient':
        return <Navigate to="/patient/dashboard" replace />;
      default:
        return <Navigate to="/login" replace />;
    }
  }

  return children;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <div className="App">
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  borderRadius: '12px',
                  background: '#ffffff',
                  color: '#374151',
                  boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                  border: '1px solid #e5e7eb',
                  fontSize: '14px',
                  fontWeight: '500',
                  padding: '16px',
                  maxWidth: '400px',
                },
                success: {
                  duration: 3000,
                  style: {
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    color: '#ffffff',
                    border: '1px solid #059669',
                  },
                  iconTheme: {
                    primary: '#ffffff',
                    secondary: '#10b981',
                  },
                },
                error: {
                  duration: 5000,
                  style: {
                    background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                    color: '#ffffff',
                    border: '1px solid #dc2626',
                  },
                  iconTheme: {
                    primary: '#ffffff',
                    secondary: '#ef4444',
                  },
                },
                loading: {
                  style: {
                    background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                    color: '#ffffff',
                    border: '1px solid #2563eb',
                  },
                  iconTheme: {
                    primary: '#ffffff',
                    secondary: '#3b82f6',
                  },
                },
              }}
            />
            
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/home" element={<HomePage />} />
              <Route
                path="/login"
                element={
                  <PublicRoute>
                    <Login />
                  </PublicRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicRoute>
                    <Register />
                  </PublicRoute>
                }
              />

              {/* Protected Routes with Layout */}
              <Route
                path="/*"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Routes>
                        {/* Admin Routes */}
                        <Route
                          path="/admin/dashboard"
                          element={
                            <ProtectedRoute allowedRoles={['admin']}>
                              <AdminDashboard />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/admin/users"
                          element={
                            <ProtectedRoute allowedRoles={['admin']}>
                              <AdminUsers />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/admin/appointments"
                          element={
                            <ProtectedRoute allowedRoles={['admin']}>
                              <AdminAppointments />
                            </ProtectedRoute>
                          }
                        />

                        {/* Doctor Routes */}
                        <Route
                          path="/doctor/dashboard"
                          element={
                            <ProtectedRoute allowedRoles={['doctor']}>
                              <DoctorDashboard />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/doctor/appointments"
                          element={
                            <ProtectedRoute allowedRoles={['doctor']}>
                              <DoctorAppointments />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/doctor/patients"
                          element={
                            <ProtectedRoute allowedRoles={['doctor']}>
                              <DoctorPatients />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/doctor/disease-prediction"
                          element={
                            <ProtectedRoute allowedRoles={['doctor']}>
                              <DiseasePrediction />
                            </ProtectedRoute>
                          }
                        />

                        {/* Patient Routes */}
                        <Route
                          path="/patient/dashboard"
                          element={
                            <ProtectedRoute allowedRoles={['patient']}>
                              <PatientDashboard />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/patient/appointments"
                          element={
                            <ProtectedRoute allowedRoles={['patient']}>
                              <PatientAppointments />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/patient/book-appointment"
                          element={
                            <ProtectedRoute allowedRoles={['patient']}>
                              <BookAppointment />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/patient/reports"
                          element={
                            <ProtectedRoute allowedRoles={['patient']}>
                              <PatientReports />
                            </ProtectedRoute>
                          }
                        />

                        {/* Shared Routes */}
                        <Route
                          path="/chat"
                          element={
                            <ProtectedRoute>
                              <ChatSupport />
                            </ProtectedRoute>
                          }
                        />

                        {/* Default redirects */}
                        <Route path="/unauthorized" element={<div className="flex items-center justify-center min-h-screen"><div className="text-center"><h1 className="text-2xl font-bold text-gray-800 mb-2">Access Denied</h1><p className="text-gray-600">You don't have permission to access this page.</p></div></div>} />
                        <Route path="*" element={<div className="flex items-center justify-center min-h-screen"><div className="text-center"><h1 className="text-2xl font-bold text-gray-800 mb-2">Page Not Found</h1><p className="text-gray-600">The page you're looking for doesn't exist.</p></div></div>} />
                      </Routes>
                    </Layout>
                  </ProtectedRoute>
                }
              />
            </Routes>
          </div>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
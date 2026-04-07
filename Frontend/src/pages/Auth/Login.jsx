import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Stethoscope, Mail, Lock, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    formState: { errors }
  } = useForm();

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      clearErrors(); // Clear any previous errors
      
      console.log('Attempting login with:', { email: data.email, password: '***' });
      
      const result = await login(data.email, data.password, false); // Don't show toast, we'll handle errors in form
      
      console.log('Login result:', result);
      
      if (result && result.success) {
        // Show success toast manually
        toast.success(`Welcome back, ${result.user.name}! 🎉`);
        
        // Redirect based on user role
        switch (result.user.role) {
          case 'admin':
            navigate('/admin/dashboard');
            break;
          case 'doctor':
            navigate('/doctor/dashboard');
            break;
          case 'patient':
            navigate('/patient/dashboard');
            break;
          default:
            navigate('/');
        }
      } else {
        // Set form error if login failed
        const errorMessage = result?.message || 'Invalid credentials. Please check your email and password.';
        console.log('Setting error:', errorMessage);
        setError('root', {
          type: 'manual',
          message: errorMessage
        });
      }
    } catch (error) {
      console.error('Login catch error:', error);
      setError('root', {
        type: 'manual',
        message: 'Network error. Please check your connection and try again.'
      });
    } finally {
      console.log('Setting loading to false');
      setIsLoading(false);
    }
  };

  const useDemoAccount = (email, password) => {
    setValue('email', email);
    setValue('password', password);
  };



  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 py-4 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        {/* Back to Home */}
        <div className="mb-6">
          <Link
            to="/home"
            className="inline-flex items-center space-x-2 text-primary-600 hover:text-primary-700 bg-white hover:bg-primary-50 px-4 py-2 rounded-lg border border-primary-200 hover:border-primary-300 transition-all duration-200 shadow-sm hover:shadow-md text-sm font-medium"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
        </div>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="flex justify-center mb-4">
            <div className="flex items-center justify-center w-16 h-16 bg-primary-600 rounded-full shadow-lg">
              <Stethoscope className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Welcome Back
          </h1>
          <p className="text-gray-600">
            Sign in to your healthcare account
          </p>
        </div>

        {/* Login Form */}
        <div className="bg-white py-6 px-6 shadow-xl rounded-2xl border border-gray-100">
          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  {...register('email', {
                    required: 'Email is required',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Invalid email address'
                    }
                  })}
                  type="email"
                  className={`w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors ${errors.email ? 'border-red-500' : ''}`}
                  placeholder="Enter your email"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters'
                    }
                  })}
                  type={showPassword ? 'text' : 'password'}
                  className={`w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors ${errors.password ? 'border-red-500' : ''}`}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 text-gray-400 hover:text-gray-600" />
                  ) : (
                    <Eye className="h-4 w-4 text-gray-400 hover:text-gray-600" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
              )}
            </div>

            {/* Error Message */}
            {errors.root && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600 flex items-center">
                  <span className="mr-2">🔒</span>
                  {errors.root.message}
                </p>
              </div>
            )}

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-primary-600 hover:bg-primary-700 disabled:bg-primary-400 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                    <span>Signing In...</span>
                  </>
                ) : (
                  <span>Sign In</span>
                )}
              </button>
            </div>
          </form>

          {/* Demo Accounts */}
          <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Demo Accounts:</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-2 bg-purple-50 rounded-lg border border-purple-200">
                <div className="flex-1">
                  <p className="font-semibold text-purple-900 text-xs">Admin Access</p>
                  <p className="text-purple-700 text-xs">admin@healthcare.com</p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-purple-600 font-mono text-xs bg-purple-100 px-2 py-1 rounded">admin123456</span>
                  <button
                    type="button"
                    onClick={() => useDemoAccount('admin@healthcare.com', 'admin123456')}
                    className="text-xs bg-purple-600 hover:bg-purple-700 text-white px-2 py-1 rounded transition-colors"
                  >
                    Use
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between p-2 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex-1">
                  <p className="font-semibold text-blue-900 text-xs">Doctor Account</p>
                  <p className="text-blue-700 text-xs">doctor@healthcare.com</p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-blue-600 font-mono text-xs bg-blue-100 px-2 py-1 rounded">password123</span>
                  <button
                    type="button"
                    onClick={() => useDemoAccount('doctor@healthcare.com', 'password123')}
                    className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded transition-colors"
                  >
                    Use
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between p-2 bg-green-50 rounded-lg border border-green-200">
                <div className="flex-1">
                  <p className="font-semibold text-green-900 text-xs">Patient Account</p>
                  <p className="text-green-700 text-xs">patient@healthcare.com</p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-green-600 font-mono text-xs bg-green-100 px-2 py-1 rounded">password123</span>
                  <button
                    type="button"
                    onClick={() => useDemoAccount('patient@healthcare.com', 'password123')}
                    className="text-xs bg-green-600 hover:bg-green-700 text-white px-2 py-1 rounded transition-colors"
                  >
                    Use
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Register Link */}
          <div className="mt-6 text-center">
            <p className="text-gray-600 text-sm">
              Don't have an account?{' '}
              <Link
                to="/register"
                className="font-semibold text-primary-600 hover:text-primary-700 transition-colors"
              >
                Sign up here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
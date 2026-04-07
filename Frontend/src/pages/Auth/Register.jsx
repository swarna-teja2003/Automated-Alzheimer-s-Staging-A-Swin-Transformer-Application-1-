 import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Stethoscope, User, Mail, Lock, Phone, Calendar, MapPin, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../../components/UI/LoadingSpinner';

const Register = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState('patient');
  const { register: registerUser, loading } = useAuth();
  const navigate = useNavigate();
  
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      role: 'patient',
      consultationFee: '',
      experience: '',
      specialization: '',
      qualification: '',
      gender: '', // Add this
      dateOfBirth: '',
      address: ''
    },
    mode: 'onBlur'
  });

  const watchedRole = watch('role');

  const onSubmit = async (data) => {
    try {
      // Format the data based on role
      const formattedData = {
        ...data,
        // Common fields for all users
        gender: data.gender,
        dateOfBirth: data.dateOfBirth,
        address: data.address,
        
        // For doctors, ensure all required fields are included
        ...(data.role === 'doctor' && {
          consultationFee: Number(data.consultationFee),
          experience: Number(data.experience), 
          specialization: data.specialization,
          qualification: data.qualification
        })
      };

      const result = await registerUser(formattedData);
      
      if (result.success) {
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
      }
    } catch (error) {
      // Handle registration error
      console.error('Registration failed:', error);
      // You may want to show an error message to the user
    }
  };

  if (loading) {
    return <LoadingSpinner text="Creating your account..." />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 py-4 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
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
            Create Account
          </h1>
          <p className="text-gray-600">
            Join our healthcare management system
          </p>
        </div>

        {/* Registration Form */}
        <div className="bg-white py-6 px-6 shadow-xl rounded-2xl border border-gray-100">
          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
            {/* Role Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">Choose Account Type</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {['patient', 'doctor'].map((role) => (
                  <label key={role} className="relative">
                    <input
                      {...register('role', { required: 'Please select a role' })}
                      type="radio"
                      value={role}
                      className="sr-only"
                    />
                    <div className={`p-4 border-2 rounded-xl cursor-pointer text-center transition-all duration-200 hover:shadow-md ${
                      watchedRole === role
                        ? 'border-primary-600 bg-primary-50 text-primary-700 shadow-lg'
                        : 'border-gray-300 hover:border-primary-300 bg-white'
                    }`}>
                      <div className="flex flex-col items-center space-y-2">
                        {role === 'patient' ? (
                          <div className={`p-2 rounded-full ${watchedRole === role ? 'bg-primary-100' : 'bg-gray-100'}`}>
                            <User className="h-6 w-6" />
                          </div>
                        ) : (
                          <div className={`p-2 rounded-full ${watchedRole === role ? 'bg-primary-100' : 'bg-gray-100'}`}>
                            <Stethoscope className="h-6 w-6" />
                          </div>
                        )}
                        <div>
                          <span className="font-semibold capitalize block">{role}</span>
                          <span className="text-xs text-gray-600 mt-1 block">
                            {role === 'patient' ? 'Book appointments & view reports' : 'Manage patients & AI diagnosis'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
              {errors.role && (
                <p className="mt-2 text-sm text-red-600">{errors.role.message}</p>
              )}
            </div>

            {/* Basic Information */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Basic Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      {...register('name', { required: 'Name is required' })}
                      type="text"
                      className={`w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors ${errors.name ? 'border-red-500' : ''}`}
                      placeholder="Enter your full name"
                    />
                  </div>
                  {errors.name && (
                    <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email Address *</label>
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

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number *</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Phone className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      {...register('phone', { required: 'Phone number is required' })}
                      type="tel"
                      className={`w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors ${errors.phone ? 'border-red-500' : ''}`}
                      placeholder="Enter your phone number"
                    />
                  </div>
                  {errors.phone && (
                    <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
                  )}
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Password *</label>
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
              </div>
            </div>

            {/* Role-specific fields */}
            {watchedRole === 'doctor' && (
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Professional Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Specialization *</label>
                    <input
                      {...register('specialization', { 
                        required: 'Specialization is required',
                        pattern: {
                          value: /^[a-zA-Z\s]{2,50}$/,
                          message: 'Please enter a valid specialization'
                        }
                      })}
                      type="text"
                      className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors ${errors.specialization ? 'border-red-500' : ''}`}
                      placeholder="e.g., Cardiology, Neurology"
                    />
                    {errors.specialization && (
                      <p className="mt-2 text-sm text-red-600">{errors.specialization.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Experience (Years) *</label>
                    <input
                      {...register('experience', { 
                        required: 'Experience is required',
                        min: {
                          value: 0,
                          message: 'Experience cannot be negative'
                        },
                        max: {
                          value: 50,
                          message: 'Please enter valid years of experience'
                        }
                      })}
                      type="number"
                      min="0"
                      max="50"
                      className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors ${errors.experience ? 'border-red-500' : ''}`}
                      placeholder="Years of experience"
                    />
                    {errors.experience && (
                      <p className="mt-2 text-sm text-red-600">{errors.experience.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Qualification *</label>
                    <input
                      {...register('qualification', { 
                        required: 'Qualification is required',
                        pattern: {
                          value: /^[a-zA-Z\s.]{2,50}$/,
                          message: 'Please enter a valid qualification'
                        }
                      })}
                      type="text"
                      className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors ${errors.qualification ? 'border-red-500' : ''}`}
                      placeholder="e.g., MBBS, MD"
                    />
                    {errors.qualification && (
                      <p className="mt-2 text-sm text-red-600">{errors.qualification.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Consultation Fee (₹) *</label>
                    <input
                      {...register('consultationFee', { 
                        required: 'Consultation fee is required',
                        min: {
                          value: 0,
                          message: 'Fee cannot be negative'
                        },
                        max: {
                          value: 10000,
                          message: 'Please enter a reasonable fee'
                        }
                      })}
                      type="number"
                      min="0"
                      className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors ${errors.consultationFee ? 'border-red-500' : ''}`}
                      placeholder="Consultation fee"
                    />
                    {errors.consultationFee && (
                      <p className="mt-2 text-sm text-red-600">{errors.consultationFee.message}</p>
                    )}
                  </div>

                  {/* Add gender field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Gender *</label>
                    <select
                      {...register('gender', { required: 'Gender is required' })}
                      className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors ${errors.gender ? 'border-red-500' : ''}`}
                    >
                      <option value="">Select gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                    {errors.gender && (
                      <p className="mt-1 text-sm text-red-600">{errors.gender.message}</p>
                    )}
                  </div>

                  {/* Add dateOfBirth field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth *</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Calendar className="h-4 w-4 text-gray-400" />
                      </div>
                      <input
                        {...register('dateOfBirth', { required: 'Date of birth is required' })}
                        type="date"
                        className={`w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors ${errors.dateOfBirth ? 'border-red-500' : ''}`}
                      />
                    </div>
                    {errors.dateOfBirth && (
                      <p className="mt-1 text-sm text-red-600">{errors.dateOfBirth.message}</p>
                    )}
                  </div>

                  {/* Add address field */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Address *</label>
                    <div className="relative">
                      <div className="absolute top-3 left-0 pl-3 flex items-start pointer-events-none">
                        <MapPin className="h-4 w-4 text-gray-400" />
                      </div>
                      <textarea
                        {...register('address', { required: 'Address is required' })}
                        rows="2"
                        className={`w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors resize-none ${errors.address ? 'border-red-500' : ''}`}
                        placeholder="Enter your complete address"
                      />
                    </div>
                    {errors.address && (
                      <p className="mt-1 text-sm text-red-600">{errors.address.message}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {watchedRole === 'patient' && (
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Personal Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth *</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Calendar className="h-4 w-4 text-gray-400" />
                      </div>
                      <input
                        {...register('dateOfBirth', { required: 'Date of birth is required for patients' })}
                        type="date"
                        className={`w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors ${errors.dateOfBirth ? 'border-red-500' : ''}`}
                      />
                    </div>
                    {errors.dateOfBirth && (
                      <p className="mt-1 text-sm text-red-600">{errors.dateOfBirth.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Gender *</label>
                    <select
                      {...register('gender', { required: 'Gender is required for patients' })}
                      className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors ${errors.gender ? 'border-red-500' : ''}`}
                    >
                      <option value="">Select gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                    {errors.gender && (
                      <p className="mt-1 text-sm text-red-600">{errors.gender.message}</p>
                    )}
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Address *</label>
                    <div className="relative">
                      <div className="absolute top-3 left-0 pl-3 flex items-start pointer-events-none">
                        <MapPin className="h-4 w-4 text-gray-400" />
                      </div>
                      <textarea
                        {...register('address', { required: 'Address is required for patients' })}
                        rows="2"
                        className={`w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors resize-none ${errors.address ? 'border-red-500' : ''}`}
                        placeholder="Enter your complete address"
                      />
                    </div>
                    {errors.address && (
                      <p className="mt-1 text-sm text-red-600">{errors.address.message}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-primary-600 hover:bg-primary-700 disabled:bg-primary-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="loading-spinner"></div>
                    <span>Creating Account...</span>
                  </>
                ) : (
                  <>
                    <span>Create Account</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-gray-600 text-sm">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-primary-600 hover:text-primary-700 transition-colors"
              >
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
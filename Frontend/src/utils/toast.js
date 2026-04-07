import toast from 'react-hot-toast';

// Custom toast utility with beautiful styling and emojis
export const showToast = {
  // Success toasts
  success: (message, options = {}) => {
    return toast.success(message, {
      style: {
        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
        color: '#ffffff',
        border: '1px solid #059669',
        borderRadius: '12px',
        padding: '16px 20px',
        fontSize: '14px',
        fontWeight: '500',
        boxShadow: '0 10px 25px -5px rgba(16, 185, 129, 0.25), 0 10px 10px -5px rgba(16, 185, 129, 0.1)',
      },
      iconTheme: {
        primary: '#ffffff',
        secondary: '#10b981',
      },
      duration: 3000,
      ...options,
    });
  },

  // Error toasts
  error: (message, options = {}) => {
    return toast.error(message, {
      style: {
        background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
        color: '#ffffff',
        border: '1px solid #dc2626',
        borderRadius: '12px',
        padding: '16px 20px',
        fontSize: '14px',
        fontWeight: '500',
        boxShadow: '0 10px 25px -5px rgba(239, 68, 68, 0.25), 0 10px 10px -5px rgba(239, 68, 68, 0.1)',
      },
      iconTheme: {
        primary: '#ffffff',
        secondary: '#ef4444',
      },
      duration: 5000,
      ...options,
    });
  },

  // Loading toasts
  loading: (message, options = {}) => {
    return toast.loading(message, {
      style: {
        background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
        color: '#ffffff',
        border: '1px solid #2563eb',
        borderRadius: '12px',
        padding: '16px 20px',
        fontSize: '14px',
        fontWeight: '500',
        boxShadow: '0 10px 25px -5px rgba(59, 130, 246, 0.25), 0 10px 10px -5px rgba(59, 130, 246, 0.1)',
      },
      iconTheme: {
        primary: '#ffffff',
        secondary: '#3b82f6',
      },
      ...options,
    });
  },

  // Info toasts
  info: (message, options = {}) => {
    return toast(message, {
      icon: 'ℹ️',
      style: {
        background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
        color: '#ffffff',
        border: '1px solid #0891b2',
        borderRadius: '12px',
        padding: '16px 20px',
        fontSize: '14px',
        fontWeight: '500',
        boxShadow: '0 10px 25px -5px rgba(6, 182, 212, 0.25), 0 10px 10px -5px rgba(6, 182, 212, 0.1)',
      },
      duration: 4000,
      ...options,
    });
  },

  // Warning toasts
  warning: (message, options = {}) => {
    return toast(message, {
      icon: '⚠️',
      style: {
        background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
        color: '#ffffff',
        border: '1px solid #d97706',
        borderRadius: '12px',
        padding: '16px 20px',
        fontSize: '14px',
        fontWeight: '500',
        boxShadow: '0 10px 25px -5px rgba(245, 158, 11, 0.25), 0 10px 10px -5px rgba(245, 158, 11, 0.1)',
      },
      duration: 4000,
      ...options,
    });
  },

  // Custom toasts with specific themes
  auth: {
    loginSuccess: (userName) => showToast.success(`🎉 Welcome back, ${userName}!`),
    loginError: () => showToast.error('🔒 Invalid credentials. Please check your email and password.'),
    registerSuccess: (userName) => showToast.success(`🎉 Welcome to HealthCare, ${userName}!`),
    registerError: () => showToast.error('📧 Registration failed. Please check your information.'),
    logout: (userName) => showToast.info(`👋 Goodbye, ${userName}! See you soon.`),
  },

  appointment: {
    booked: () => showToast.success('🎉 Appointment booked successfully!'),
    cancelled: () => showToast.warning('🚫 Appointment cancelled successfully!'),
    updated: () => showToast.success('📅 Appointment updated successfully!'),
    error: (message) => showToast.error(`❌ ${message}`),
  },

  medical: {
    reportDownloaded: () => showToast.success('📄 Report downloaded successfully!'),
    predictionComplete: () => showToast.success('🧠 Disease prediction completed!'),
    notesSaved: () => showToast.success('📝 Notes saved successfully!'),
    error: (message) => showToast.error(`🏥 ${message}`),
  },

  user: {
    updated: () => showToast.success('✅ User updated successfully!'),
    deleted: () => showToast.success('🗑️ User deleted successfully!'),
    created: () => showToast.success('👤 User created successfully!'),
    error: (message) => showToast.error(`❌ ${message}`),
  },

  chat: {
    messageSent: () => showToast.success('💬 Message sent successfully!'),
    historyCleared: () => showToast.success('🧹 Chat history cleared!'),
    error: (message) => showToast.error(`💬 ${message}`),
  },

  // Promise-based toasts for async operations
  promise: (promise, messages) => {
    return toast.promise(promise, {
      loading: {
        render: messages.loading || 'Loading...',
        style: {
          background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
          color: '#ffffff',
          border: '1px solid #2563eb',
          borderRadius: '12px',
          padding: '16px 20px',
          fontSize: '14px',
          fontWeight: '500',
        },
      },
      success: {
        render: messages.success || 'Success!',
        style: {
          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
          color: '#ffffff',
          border: '1px solid #059669',
          borderRadius: '12px',
          padding: '16px 20px',
          fontSize: '14px',
          fontWeight: '500',
        },
      },
      error: {
        render: messages.error || 'Something went wrong!',
        style: {
          background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
          color: '#ffffff',
          border: '1px solid #dc2626',
          borderRadius: '12px',
          padding: '16px 20px',
          fontSize: '14px',
          fontWeight: '500',
        },
      },
    });
  },

  // Dismiss all toasts
  dismiss: () => toast.dismiss(),

  // Remove specific toast
  remove: (toastId) => toast.remove(toastId),
};

export default showToast;
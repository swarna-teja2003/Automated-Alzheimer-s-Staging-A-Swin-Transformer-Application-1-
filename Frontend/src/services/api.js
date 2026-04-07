import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add request interceptor to include token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        
        // Handle FormData - remove Content-Type to let browser set it automatically
        if (config.data instanceof FormData) {
            delete config.headers['Content-Type'];
        }
        
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Add response interceptor to handle errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    login: (credentials) => api.post('/auth/login', credentials),
    register: (userData) => api.post('/auth/register', userData),
    getMe: () => api.get('/auth/me'),
};

// Admin API
export const adminAPI = {
    getDashboard: () => api.get('/admin/dashboard'),
    getUsers: (params) => api.get('/admin/users', { params }),
    updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
    deleteUser: (id) => api.delete(`/admin/users/${id}`),
    getAppointments: (params) => api.get('/admin/appointments', { params }),
};

// Doctor API
export const doctorAPI = {
    getDashboard: () => api.get('/doctor/dashboard'),
    getAppointments: (params) => api.get('/doctor/appointments', { params }),
    updateAppointmentStatus: (id, data) => api.put(`/doctor/appointments/${id}/status`, data),
    getPatients: () => api.get('/doctor/patients'),
    getPatient: (id) => api.get(`/doctor/patients/${id}`),
    predictDisease: (formData) => api.post('/doctor/disease-prediction', formData),
    downloadReportPDF: (id) => api.get(`/doctor/reports/${id}/pdf`, { responseType: 'blob' }),
};

// Patient API
export const patientAPI = {
    getDashboard: () => api.get('/patient/dashboard'),
    getDoctors: (params) => api.get('/patient/doctors', { params }),
    bookAppointment: (data) => api.post('/patient/appointments', data),
    getAppointments: (params) => api.get('/patient/appointments', { params }),
    getReports: () => api.get('/patient/reports'),
    downloadReport: (id) => api.get(`/patient/reports/${id}/pdf`, { responseType: 'blob' }),
};

// Appointment API
export const appointmentAPI = {
    getAvailableSlots: (params) => api.get('/appointment/available-slots', { params }),
    cancelAppointment: (id) => api.put(`/appointment/${id}/cancel`),
    getAppointment: (id) => api.get(`/appointment/${id}`),
};

// ML API
export const mlAPI = {
    predict: (formData) => api.post('/ml/predict', formData),
    getHealth: () => api.get('/ml/health'),
    getModelInfo: () => api.get('/ml/model-info'),
};

// Chat API
export const chatAPI = {
    sendMessage: (data) => api.post('/chat/message', data),
    getHistory: (params) => api.get('/chat/history', { params }),
    resolveMessage: (id) => api.put(`/chat/${id}/resolve`),
    clearHistory: () => api.delete('/chat/clear'),
};

export default api;
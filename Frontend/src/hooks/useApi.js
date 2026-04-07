import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminAPI, doctorAPI, patientAPI, appointmentAPI, mlAPI, chatAPI } from '../services/api';
import toast from 'react-hot-toast';

// Admin hooks
export const useAdminDashboard = () => {
  return useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: () => adminAPI.getDashboard().then(res => res.data),
  });
};

export const useAdminUsers = (params) => {
  return useQuery({
    queryKey: ['admin', 'users', params],
    queryFn: () => adminAPI.getUsers(params).then(res => res.data),
  });
};

export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => adminAPI.updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      toast.success('✅ User updated successfully!');
    },
    onError: (error) => {
      toast.error(`❌ ${error.response?.data?.message || 'Failed to update user'}`);
    },
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => adminAPI.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      toast.success('🗑️ User deleted successfully!');
    },
    onError: (error) => {
      toast.error(`❌ ${error.response?.data?.message || 'Failed to delete user'}`);
    },
  });
};

export const useAdminAppointments = (params) => {
  return useQuery({
    queryKey: ['admin', 'appointments', params],
    queryFn: () => adminAPI.getAppointments(params).then(res => res.data),
  });
};

// Doctor hooks
export const useDoctorDashboard = () => {
  return useQuery({
    queryKey: ['doctor', 'dashboard'],
    queryFn: () => doctorAPI.getDashboard().then(res => res.data),
  });
};

export const useDoctorAppointments = (params) => {
  return useQuery({
    queryKey: ['doctor', 'appointments', params],
    queryFn: () => doctorAPI.getAppointments(params).then(res => res.data),
  });
};

export const useUpdateAppointmentStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => doctorAPI.updateAppointmentStatus(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctor', 'appointments'] });
      toast.success('📅 Appointment status updated successfully!');
    },
    onError: (error) => {
      toast.error(`❌ ${error.response?.data?.message || 'Failed to update appointment'}`);
    },
  });
};

export const useDoctorPatients = () => {
  return useQuery({
    queryKey: ['doctor', 'patients'],
    queryFn: () => doctorAPI.getPatients().then(res => res.data),
  });
};

export const useDoctorPatient = (id) => {
  return useQuery({
    queryKey: ['doctor', 'patient', id],
    queryFn: () => doctorAPI.getPatient(id).then(res => res.data),
    enabled: !!id,
  });
};

export const usePredictDisease = () => {
  return useMutation({
    mutationFn: (formData) => doctorAPI.predictDisease(formData),
    onSuccess: () => {
      toast.success('🧠 Disease prediction completed successfully!');
    },
    onError: (error) => {
      toast.error(`❌ ${error.response?.data?.message || 'Prediction failed'}`);
    },
  });
};

// Patient hooks
export const usePatientDashboard = () => {
  return useQuery({
    queryKey: ['patient', 'dashboard'],
    queryFn: () => patientAPI.getDashboard().then(res => res.data),
  });
};

export const usePatientDoctors = (params) => {
  return useQuery({
    queryKey: ['patient', 'doctors', params],
    queryFn: () => patientAPI.getDoctors(params).then(res => res.data),
  });
};

export const useBookAppointment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => patientAPI.bookAppointment(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient', 'appointments'] });
      toast.success('🎉 Appointment booked successfully!');
    },
    onError: (error) => {
      toast.error(`❌ ${error.response?.data?.message || 'Failed to book appointment'}`);
    },
  });
};

export const usePatientAppointments = (params) => {
  return useQuery({
    queryKey: ['patient', 'appointments', params],
    queryFn: () => patientAPI.getAppointments(params).then(res => res.data),
  });
};

export const usePatientReports = () => {
  return useQuery({
    queryKey: ['patient', 'reports'],
    queryFn: () => patientAPI.getReports().then(res => res.data),
  });
};

export const useDownloadReport = () => {
  return useMutation({
    mutationFn: (id) => patientAPI.downloadReport(id),
    onSuccess: (response, id) => {
      // Create blob and download
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `medical-report-${id}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
      toast.success('📄 Report downloaded successfully!');
    },
    onError: (error) => {
      toast.error(`❌ ${error.response?.data?.message || 'Failed to download report'}`);
    },
  });
};

// Appointment hooks
export const useAvailableSlots = (params) => {
  return useQuery({
    queryKey: ['appointment', 'available-slots', params],
    queryFn: () => appointmentAPI.getAvailableSlots(params).then(res => res.data),
    enabled: !!(params?.doctorId && params?.date),
  });
};

export const useCancelAppointment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => appointmentAPI.cancelAppointment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('🚫 Appointment cancelled successfully!');
    },
    onError: (error) => {
      toast.error(`❌ ${error.response?.data?.message || 'Failed to cancel appointment'}`);
    },
  });
};

// ML hooks
export const useMLPredict = () => {
  return useMutation({
    mutationFn: (formData) => mlAPI.predict(formData),
    onError: (error) => {
      toast.error(`🤖 ${error.response?.data?.message || 'AI prediction failed'}`);
    },
  });
};

export const useMLHealth = () => {
  return useQuery({
    queryKey: ['ml', 'health'],
    queryFn: () => mlAPI.getHealth().then(res => res.data),
    retry: false,
  });
};

export const useMLModelInfo = () => {
  return useQuery({
    queryKey: ['ml', 'model-info'],
    queryFn: () => mlAPI.getModelInfo().then(res => res.data),
  });
};

// Chat hooks
export const useSendMessage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => chatAPI.sendMessage(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chat', 'history'] });
    },
    onError: (error) => {
      toast.error(`💬 ${error.response?.data?.message || 'Failed to send message'}`);
    },
  });
};

export const useChatHistory = (params) => {
  return useQuery({
    queryKey: ['chat', 'history', params],
    queryFn: () => chatAPI.getHistory(params).then(res => res.data),
  });
};

export const useClearChatHistory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => chatAPI.clearHistory(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chat', 'history'] });
      toast.success('🧹 Chat history cleared successfully!');
    },
    onError: (error) => {
      toast.error(`❌ ${error.response?.data?.message || 'Failed to clear history'}`);
    },
  });
};
import React from 'react';
import { Users, Calendar, FileText, Brain, Clock, CheckCircle } from 'lucide-react';
import { useDoctorDashboard, useDoctorAppointments } from '../../hooks/useApi';
import LoadingSpinner from '../../components/UI/LoadingSpinner';

const DoctorDashboard = () => {
  const { data: dashboardData, isLoading: dashboardLoading, error: dashboardError } = useDoctorDashboard();
  const { data: appointmentsData, isLoading: appointmentsLoading } = useDoctorAppointments({ limit: 10 });

  const isLoading = dashboardLoading || appointmentsLoading;
  
  if (isLoading) return <LoadingSpinner text="Loading dashboard..." />;
  if (dashboardError) return <div className="text-red-600 text-center py-8">Failed to load dashboard data</div>;

  const stats = dashboardData?.stats || {};
  const allAppointments = appointmentsData?.appointments || [];
  
  // Filter today's appointments
  const today = new Date().toDateString();
  const todayAppointments = allAppointments.filter(apt => 
    new Date(apt.appointmentDate).toDateString() === today
  );

  const statsConfig = [
    {
      name: 'My Patients',
      value: stats.totalPatients || 0,
      icon: Users,
      color: 'bg-blue-500'
    },
    {
      name: 'Total Appointments',
      value: stats.totalAppointments || 0,
      icon: Calendar,
      color: 'bg-green-500'
    },
    {
      name: 'Pending Appointments',
      value: stats.pendingAppointments || 0,
      icon: Clock,
      color: 'bg-yellow-500'
    },
    {
      name: 'Completed',
      value: stats.completedAppointments || 0,
      icon: CheckCircle,
      color: 'bg-purple-500'
    },
    {
      name: 'AI Reports',
      value: stats.totalReports || 0,
      icon: Brain,
      color: 'bg-orange-500'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Doctor Dashboard</h1>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {statsConfig.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="card">
              <div className="card-body">
                <div className="flex items-center">
                  <div className={`p-3 rounded-lg ${stat.color}`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Today's Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-900">Today's Appointments</h3>
          </div>
          <div className="card-body">
            <div className="space-y-4">
              {todayAppointments.length > 0 ? (
                todayAppointments.map((appointment) => (
                  <div key={appointment._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{appointment.patient?.name}</p>
                      <p className="text-xs text-gray-600">{appointment.reason}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-sm text-primary-600 font-medium">{appointment.timeSlot}</span>
                      <p className={`text-xs ${
                        appointment.status === 'confirmed' ? 'text-green-600' :
                        appointment.status === 'pending' ? 'text-yellow-600' : 'text-gray-600'
                      }`}>
                        {appointment.status}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-sm">No appointments today</p>
              )}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
          </div>
          <div className="card-body">
            <div className="space-y-3">
              <button 
                onClick={() => window.location.href = '/doctor/appointments'}
                className="w-full text-left p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
              >
                <p className="text-sm font-medium text-blue-900">View All Appointments</p>
                <p className="text-xs text-blue-600">Manage your schedule</p>
              </button>
              <button 
                onClick={() => window.location.href = '/doctor/patients'}
                className="w-full text-left p-3 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
              >
                <p className="text-sm font-medium text-green-900">Patient Records</p>
                <p className="text-xs text-green-600">Access patient information</p>
              </button>
              <button 
                onClick={() => window.location.href = '/doctor/disease-prediction'}
                className="w-full text-left p-3 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
              >
                <p className="text-sm font-medium text-purple-900">AI Disease Prediction</p>
                <p className="text-xs text-purple-600">Analyze medical images</p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
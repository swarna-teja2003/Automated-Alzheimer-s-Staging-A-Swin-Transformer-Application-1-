import React from 'react';
import { Calendar, FileText, Clock, CheckCircle } from 'lucide-react';
import { usePatientDashboard } from '../../hooks/useApi';
import LoadingSpinner from '../../components/UI/LoadingSpinner';

const PatientDashboard = () => {
  const { data: dashboardData, isLoading, error } = usePatientDashboard();
  
  if (isLoading) return <LoadingSpinner text="Loading dashboard..." />;
  if (error) return <div className="text-red-600 text-center py-8">Failed to load dashboard data</div>;

  const stats = dashboardData?.stats || {};
  const recentAppointments = dashboardData?.recentAppointments || [];

  const statsConfig = [
    {
      name: 'Total Appointments',
      value: stats.totalAppointments || 0,
      icon: Calendar,
      color: 'bg-blue-500',
      change: 'All time'
    },
    {
      name: 'Pending Appointments',
      value: stats.pendingAppointments || 0,
      icon: Clock,
      color: 'bg-yellow-500',
      change: 'Awaiting approval'
    },
    {
      name: 'Completed',
      value: stats.completedAppointments || 0,
      icon: CheckCircle,
      color: 'bg-green-500',
      change: 'Finished visits'
    },
    {
      name: 'Medical Reports',
      value: stats.totalReports || 0,
      icon: FileText,
      color: 'bg-purple-500',
      change: 'Available to view'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Patient Dashboard</h1>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
                    <p className="text-xs text-gray-500">{stat.change}</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-900">Upcoming Appointments</h3>
          </div>
          <div className="card-body">
            <div className="space-y-4">
              {recentAppointments.length > 0 ? (
                recentAppointments.slice(0, 5).map((appointment) => (
                  <div key={appointment._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{appointment.doctor?.name}</p>
                      <p className="text-xs text-gray-600">
                        {appointment.doctor?.specialization} • {new Date(appointment.appointmentDate).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`badge ${
                      appointment.status === 'confirmed' ? 'badge-success' :
                      appointment.status === 'pending' ? 'badge-warning' :
                      appointment.status === 'completed' ? 'badge-info' : 'badge-error'
                    }`}>
                      {appointment.status}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-4">
                  <p className="text-gray-500 text-sm">No appointments yet</p>
                  <button 
                    onClick={() => window.location.href = '/patient/book-appointment'}
                    className="mt-2 text-primary-600 text-sm font-medium hover:text-primary-700"
                  >
                    Book your first appointment
                  </button>
                </div>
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
                onClick={() => window.location.href = '/patient/book-appointment'}
                className="w-full text-left p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
              >
                <p className="text-sm font-medium text-blue-900">Book New Appointment</p>
                <p className="text-xs text-blue-600">Schedule with available doctors</p>
              </button>
              <button 
                onClick={() => window.location.href = '/patient/appointments'}
                className="w-full text-left p-3 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
              >
                <p className="text-sm font-medium text-green-900">View Appointments</p>
                <p className="text-xs text-green-600">Check your appointment history</p>
              </button>
              <button 
                onClick={() => window.location.href = '/patient/reports'}
                className="w-full text-left p-3 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
              >
                <p className="text-sm font-medium text-purple-900">Medical Reports</p>
                <p className="text-xs text-purple-600">Access your health reports</p>
              </button>
              <button 
                onClick={() => window.location.href = '/chat'}
                className="w-full text-left p-3 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors"
              >
                <p className="text-sm font-medium text-orange-900">Ask AI Support</p>
                <p className="text-xs text-orange-600">Get healthcare assistance</p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
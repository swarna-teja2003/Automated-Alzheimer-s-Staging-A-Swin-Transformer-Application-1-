import React from 'react';
import { Users, Calendar, FileText, Activity, Clock } from 'lucide-react';
import { useAdminDashboard, useAdminUsers, useAdminAppointments } from '../../hooks/useApi';
import LoadingSpinner from '../../components/UI/LoadingSpinner';

const AdminDashboard = () => {
  const { data: dashboardData, isLoading: dashboardLoading, error: dashboardError } = useAdminDashboard();
  const { data: usersData, isLoading: usersLoading } = useAdminUsers({ limit: 5 });
  const { data: appointmentsData, isLoading: appointmentsLoading } = useAdminAppointments({ limit: 5 });

  const isLoading = dashboardLoading || usersLoading || appointmentsLoading;
  
  if (isLoading) return <LoadingSpinner text="Loading dashboard..." />;
  if (dashboardError) return <div className="text-red-600 text-center py-8">Failed to load dashboard data</div>;

  const stats = dashboardData?.stats || {};
  const recentUsers = usersData?.users || [];
  const recentAppointments = appointmentsData?.appointments || [];

  const statsConfig = [
    {
      name: 'Total Patients',
      value: stats.totalPatients || 0,
      icon: Users,
      color: 'bg-blue-500'
    },
    {
      name: 'Total Doctors',
      value: stats.totalDoctors || 0,
      icon: Activity,
      color: 'bg-green-500'
    },
    {
      name: 'Total Appointments',
      value: stats.totalAppointments || 0,
      icon: Calendar,
      color: 'bg-purple-500'
    },
    {
      name: 'Pending Appointments',
      value: stats.pendingAppointments || 0,
      icon: Clock,
      color: 'bg-yellow-500'
    },
    {
      name: 'Total Reports',
      value: stats.totalReports || 0,
      icon: FileText,
      color: 'bg-orange-500'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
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

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-900">Recent Users</h3>
          </div>
          <div className="card-body">
            <div className="space-y-4">
              {recentUsers.length > 0 ? (
                recentUsers.map((user) => (
                  <div key={user._id} className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-primary-600 font-semibold text-sm">
                        {user.name?.charAt(0)?.toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{user.name}</p>
                      <p className="text-xs text-gray-600">
                        {user.role} • {new Date(user.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-sm">No recent users</p>
              )}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-900">Recent Appointments</h3>
          </div>
          <div className="card-body">
            <div className="space-y-4">
              {recentAppointments.length > 0 ? (
                recentAppointments.map((appointment) => (
                  <div key={appointment._id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {appointment.patient?.name} → {appointment.doctor?.name}
                      </p>
                      <p className="text-xs text-gray-600">
                        {new Date(appointment.appointmentDate).toLocaleDateString()} at {appointment.timeSlot}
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
                <p className="text-gray-500 text-sm">No recent appointments</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
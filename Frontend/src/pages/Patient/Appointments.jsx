import React, { useState } from 'react';
import { Calendar, Clock, User, Stethoscope, Eye, X, Plus, Filter } from 'lucide-react';
import { usePatientAppointments, useCancelAppointment } from '../../hooks/useApi';
import LoadingSpinner from '../../components/UI/LoadingSpinner';

const PatientAppointments = () => {
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  
  const { data: appointmentsData, isLoading, error } = usePatientAppointments({ limit: 50 });
  const cancelMutation = useCancelAppointment();

  if (isLoading) return <LoadingSpinner text="Loading appointments..." />;
  if (error) return <div className="text-red-600 text-center py-8">Failed to load appointments</div>;

  const appointments = appointmentsData?.appointments || [];

  const filteredAppointments = appointments.filter(appointment => 
    statusFilter === 'all' || appointment.status === statusFilter
  );

  const getStatusBadge = (status) => {
    const statusStyles = {
      pending: 'badge-warning',
      confirmed: 'badge-success',
      completed: 'badge-info',
      rejected: 'badge-danger',
      cancelled: 'badge-gray'
    };
    return `badge ${statusStyles[status] || 'badge-gray'}`;
  };

  const handleCancelAppointment = (appointmentId) => {
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      cancelMutation.mutate(appointmentId);
    }
  };

  const handleViewDetails = (appointment) => {
    setSelectedAppointment(appointment);
    setShowDetailsModal(true);
  };

  const appointmentStats = {
    total: appointments.length,
    pending: appointments.filter(a => a.status === 'pending').length,
    confirmed: appointments.filter(a => a.status === 'confirmed').length,
    completed: appointments.filter(a => a.status === 'completed').length,
    cancelled: appointments.filter(a => a.status === 'cancelled').length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Appointments</h1>
          <p className="text-gray-600 mt-1">View and manage your medical appointments</p>
        </div>
        <button 
          onClick={() => window.location.href = '/patient/book-appointment'}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="h-5 w-5" />
          <span>Book New Appointment</span>
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-blue-500">
                <Calendar className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total</p>
                <p className="text-2xl font-bold text-gray-900">{appointmentStats.total}</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-yellow-500">
                <Clock className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-gray-900">{appointmentStats.pending}</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-green-500">
                <Calendar className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Confirmed</p>
                <p className="text-2xl font-bold text-gray-900">{appointmentStats.confirmed}</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-blue-600">
                <Calendar className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-900">{appointmentStats.completed}</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-gray-500">
                <X className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Cancelled</p>
                <p className="text-2xl font-bold text-gray-900">{appointmentStats.cancelled}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="card">
        <div className="card-body">
          <div className="flex items-center space-x-4">
            <Filter className="h-5 w-5 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="form-input"
            >
              <option value="all">All Appointments</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* Appointments List */}
      <div className="space-y-4">
        {filteredAppointments.length === 0 ? (
          <div className="card">
            <div className="card-body text-center py-12">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">
                {statusFilter === 'all' ? 'No appointments found' : `No ${statusFilter} appointments`}
              </p>
              <button 
                onClick={() => window.location.href = '/patient/book-appointment'}
                className="btn-primary"
              >
                Book Your First Appointment
              </button>
            </div>
          </div>
        ) : (
          filteredAppointments.map((appointment) => (
            <div key={appointment._id} className="card hover:shadow-md transition-shadow">
              <div className="card-body">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                      <Stethoscope className="h-6 w-6 text-white" />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{appointment.doctor?.name}</h3>
                          <p className="text-primary-600 font-medium">{appointment.doctor?.specialization}</p>
                        </div>
                        <span className={getStatusBadge(appointment.status)}>
                          {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-sm font-medium text-gray-700">Date & Time</p>
                          <p className="text-sm text-gray-600">
                            {new Date(appointment.appointmentDate).toLocaleDateString()} at {appointment.timeSlot}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Booked On</p>
                          <p className="text-sm text-gray-600">
                            {new Date(appointment.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      
                      <div className="mb-4">
                        <p className="text-sm font-medium text-gray-700 mb-1">Reason for Visit</p>
                        <p className="text-sm text-gray-600">{appointment.reason}</p>
                      </div>

                      {appointment.rejectionReason && (
                        <div className="mb-4">
                          <p className="text-sm font-medium text-gray-700 mb-1">Rejection Reason</p>
                          <p className="text-sm text-red-600">{appointment.rejectionReason}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col space-y-2 ml-4">
                    <button 
                      onClick={() => handleViewDetails(appointment)}
                      className="btn-secondary flex items-center space-x-2 text-sm"
                    >
                      <Eye className="h-4 w-4" />
                      <span>View Details</span>
                    </button>
                    
                    {(appointment.status === 'pending' || appointment.status === 'confirmed') && (
                      <button
                        onClick={() => handleCancelAppointment(appointment._id)}
                        className="btn-danger flex items-center space-x-2 text-sm"
                        disabled={cancelMutation.isLoading}
                      >
                        <X className="h-4 w-4" />
                        <span>Cancel</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Appointment Details Modal */}
      {showDetailsModal && selectedAppointment && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border max-w-2xl shadow-lg rounded-md bg-white">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Appointment Details</h3>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="text-gray-500 hover:text-gray-700 text-xl"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-6">
              {/* Doctor Information */}
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center">
                    <Stethoscope className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <h4 className="text-xl font-semibold text-blue-900">{selectedAppointment.doctor?.name}</h4>
                    <p className="text-blue-700">{selectedAppointment.doctor?.specialization}</p>
                    <p className="text-sm text-blue-600">{selectedAppointment.doctor?.qualification}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedAppointment.doctor?.phone && (
                    <div>
                      <p className="text-sm font-medium text-blue-700">Phone</p>
                      <p className="text-blue-900">{selectedAppointment.doctor.phone}</p>
                    </div>
                  )}
                  {selectedAppointment.doctor?.email && (
                    <div>
                      <p className="text-sm font-medium text-blue-700">Email</p>
                      <p className="text-blue-900">{selectedAppointment.doctor.email}</p>
                    </div>
                  )}
                  {selectedAppointment.doctor?.experience && (
                    <div>
                      <p className="text-sm font-medium text-blue-700">Experience</p>
                      <p className="text-blue-900">{selectedAppointment.doctor.experience} years</p>
                    </div>
                  )}
                  {selectedAppointment.doctor?.consultationFee && (
                    <div>
                      <p className="text-sm font-medium text-blue-700">Consultation Fee</p>
                      <p className="text-blue-900">${selectedAppointment.doctor.consultationFee}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Appointment Information */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-3">Appointment Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Date</p>
                    <p className="text-gray-900">{new Date(selectedAppointment.appointmentDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Time</p>
                    <p className="text-gray-900">{selectedAppointment.timeSlot}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Status</p>
                    <span className={getStatusBadge(selectedAppointment.status)}>
                      {selectedAppointment.status.charAt(0).toUpperCase() + selectedAppointment.status.slice(1)}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Booked On</p>
                    <p className="text-gray-900">{new Date(selectedAppointment.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>

              {/* Reason for Visit */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Reason for Visit</h4>
                <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedAppointment.reason}</p>
              </div>

              {/* Rejection Reason (if applicable) */}
              {selectedAppointment.rejectionReason && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Rejection Reason</h4>
                  <p className="text-red-700 bg-red-50 p-3 rounded-lg border border-red-200">{selectedAppointment.rejectionReason}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="btn-secondary"
                >
                  Close
                </button>
                {(selectedAppointment.status === 'pending' || selectedAppointment.status === 'confirmed') && (
                  <button
                    onClick={() => {
                      setShowDetailsModal(false);
                      handleCancelAppointment(selectedAppointment._id);
                    }}
                    className="btn-danger"
                    disabled={cancelMutation.isLoading}
                  >
                    Cancel Appointment
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientAppointments;
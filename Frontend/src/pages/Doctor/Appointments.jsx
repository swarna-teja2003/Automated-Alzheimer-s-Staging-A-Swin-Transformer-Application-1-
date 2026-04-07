import React, { useState } from 'react';
import { Calendar, Clock, User, Check, X, Eye, MessageSquare, FileText } from 'lucide-react';
import { useDoctorAppointments, useUpdateAppointmentStatus } from '../../hooks/useApi';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

const DoctorAppointments = () => {
  const [selectedTab, setSelectedTab] = useState('pending');
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [notes, setNotes] = useState('');

  // API hooks
  const { data: appointmentsData, isLoading, error } = useDoctorAppointments({ limit: 50 });
  const updateStatusMutation = useUpdateAppointmentStatus();

  const handleAcceptAppointment = (appointmentId) => {
    updateStatusMutation.mutate({
      id: appointmentId,
      data: { status: 'confirmed' }
    });
  };

  const handleRejectAppointment = (appointmentId) => {
    const reason = prompt('Please provide a reason for rejection:');
    if (reason) {
      updateStatusMutation.mutate({
        id: appointmentId,
        data: { status: 'rejected', rejectionReason: reason }
      });
    }
  };

  const handleAddNotes = (appointment) => {
    setSelectedAppointment(appointment);
    setShowNotesModal(true);
  };

  const handleViewDetails = (appointment) => {
    setSelectedAppointment(appointment);
    setShowDetailsModal(true);
  };

  const saveNotes = () => {
    // In a real app, you would save notes via API
    toast.success('📝 Notes saved successfully!');
    setShowNotesModal(false);
    setNotes('');
    setSelectedAppointment(null);
  };

  if (isLoading) return <LoadingSpinner text="Loading appointments..." />;
  if (error) return <div className="text-red-600 text-center py-8">Failed to load appointments</div>;

  const appointments = appointmentsData?.appointments || [];
  
  // Group appointments by status
  const groupedAppointments = {
    pending: appointments.filter(a => a.status === 'pending'),
    confirmed: appointments.filter(a => a.status === 'confirmed'),
    rejected: appointments.filter(a => a.status === 'rejected'),
    completed: appointments.filter(a => a.status === 'completed')
  };

  const tabs = [
    { id: 'pending', label: 'Pending', count: groupedAppointments.pending.length, color: 'text-yellow-600' },
    { id: 'confirmed', label: 'Confirmed', count: groupedAppointments.confirmed.length, color: 'text-green-600' },
    { id: 'completed', label: 'Completed', count: groupedAppointments.completed.length, color: 'text-blue-600' },
    { id: 'rejected', label: 'Rejected', count: groupedAppointments.rejected.length, color: 'text-red-600' }
  ];

  const currentAppointments = groupedAppointments[selectedTab] || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Appointments</h1>
          <p className="text-gray-600 mt-1">Manage your patient appointments</p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-yellow-500">
                <Clock className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-gray-900">{groupedAppointments.pending.length}</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-green-500">
                <Check className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Confirmed</p>
                <p className="text-2xl font-bold text-gray-900">{groupedAppointments.confirmed.length}</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-red-500">
                <X className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Rejected</p>
                <p className="text-2xl font-bold text-gray-900">{groupedAppointments.rejected.length}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="card">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  selectedTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
                <span className={`ml-2 py-0.5 px-2 rounded-full text-xs ${
                  selectedTab === tab.id ? 'bg-primary-100 text-primary-600' : 'bg-gray-100 text-gray-600'
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </nav>
        </div>

        {/* Appointments List */}
        <div className="p-6">
          {currentAppointments.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No {selectedTab} appointments</p>
            </div>
          ) : (
            <div className="space-y-4">
              {currentAppointments.map((appointment) => (
                <div key={appointment._id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4 mb-4">
                        <div className="w-12 h-12 bg-primary-600 rounded-full flex items-center justify-center">
                          <User className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{appointment.patient?.name}</h3>
                          <p className="text-sm text-gray-600">{appointment.patient?.email}</p>
                          {appointment.patient?.dateOfBirth && (
                            <p className="text-sm text-gray-600">
                              {new Date().getFullYear() - new Date(appointment.patient.dateOfBirth).getFullYear()} years, {appointment.patient?.gender}
                            </p>
                          )}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-sm font-medium text-gray-700">Date & Time</p>
                          <p className="text-sm text-gray-600">
                            {new Date(appointment.appointmentDate).toLocaleDateString()} at {appointment.timeSlot}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Contact</p>
                          <p className="text-sm text-gray-600">{appointment.patient?.phone}</p>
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

                    {/* Actions */}
                    <div className="flex flex-col space-y-2 ml-4">
                      {selectedTab === 'pending' && (
                        <>
                          <button
                            onClick={() => handleAcceptAppointment(appointment._id)}
                            className="btn-success flex items-center space-x-2 text-sm"
                          >
                            <Check className="h-4 w-4" />
                            <span>Accept</span>
                          </button>
                          <button
                            onClick={() => handleRejectAppointment(appointment._id)}
                            className="btn-danger flex items-center space-x-2 text-sm"
                          >
                            <X className="h-4 w-4" />
                            <span>Reject</span>
                          </button>
                        </>
                      )}
                      
                      {(selectedTab === 'confirmed' || selectedTab === 'completed') && (
                        <>
                          <button
                            onClick={() => handleAddNotes(appointment)}
                            className="btn-primary flex items-center space-x-2 text-sm"
                          >
                            <MessageSquare className="h-4 w-4" />
                            <span>Add Notes</span>
                          </button>
                          <button className="btn-secondary flex items-center space-x-2 text-sm">
                            <FileText className="h-4 w-4" />
                            <span>Generate Report</span>
                          </button>
                        </>
                      )}
                      
                      <button 
                        onClick={() => handleViewDetails(appointment)}
                        className="text-primary-600 hover:text-primary-800 flex items-center space-x-2 text-sm"
                      >
                        <Eye className="h-4 w-4" />
                        <span>View Details</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Notes Modal */}
      {showNotesModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Add Notes for {selectedAppointment?.patient.name}
              </h3>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows="4"
                className="form-input w-full"
                placeholder="Enter your notes here..."
              />
              <div className="flex justify-end space-x-3 mt-4">
                <button
                  onClick={() => setShowNotesModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={saveNotes}
                  className="btn-primary"
                >
                  Save Notes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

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
              {/* Patient Info */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-3">Patient Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Name</p>
                    <p className="text-gray-900">{selectedAppointment.patient?.name}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Email</p>
                    <p className="text-gray-900">{selectedAppointment.patient?.email}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Phone</p>
                    <p className="text-gray-900">{selectedAppointment.patient?.phone}</p>
                  </div>
                  {selectedAppointment.patient?.dateOfBirth && (
                    <div>
                      <p className="text-sm font-medium text-gray-700">Age</p>
                      <p className="text-gray-900">
                        {new Date().getFullYear() - new Date(selectedAppointment.patient.dateOfBirth).getFullYear()} years
                      </p>
                    </div>
                  )}
                  {selectedAppointment.patient?.gender && (
                    <div>
                      <p className="text-sm font-medium text-gray-700">Gender</p>
                      <p className="text-gray-900">{selectedAppointment.patient.gender}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Appointment Info */}
              <div className="bg-primary-50 rounded-lg p-4">
                <h4 className="font-semibold text-primary-900 mb-3">Appointment Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-primary-700">Date</p>
                    <p className="text-primary-900">{new Date(selectedAppointment.appointmentDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-primary-700">Time</p>
                    <p className="text-primary-900">{selectedAppointment.timeSlot}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-primary-700">Status</p>
                    <span className={`badge ${
                      selectedAppointment.status === 'confirmed' ? 'badge-success' :
                      selectedAppointment.status === 'pending' ? 'badge-warning' :
                      selectedAppointment.status === 'completed' ? 'badge-info' : 'badge-error'
                    }`}>
                      {selectedAppointment.status.charAt(0).toUpperCase() + selectedAppointment.status.slice(1)}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-primary-700">Booked On</p>
                    <p className="text-primary-900">{new Date(selectedAppointment.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>

              {/* Reason */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Reason for Visit</h4>
                <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedAppointment.reason}</p>
              </div>

              {/* Rejection Reason */}
              {selectedAppointment.rejectionReason && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Rejection Reason</h4>
                  <p className="text-red-700 bg-red-50 p-3 rounded-lg">{selectedAppointment.rejectionReason}</p>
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
                {selectedAppointment.status === 'pending' && (
                  <>
                    <button
                      onClick={() => {
                        handleAcceptAppointment(selectedAppointment._id);
                        setShowDetailsModal(false);
                      }}
                      className="btn-success"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => {
                        handleRejectAppointment(selectedAppointment._id);
                        setShowDetailsModal(false);
                      }}
                      className="btn-danger"
                    >
                      Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorAppointments;
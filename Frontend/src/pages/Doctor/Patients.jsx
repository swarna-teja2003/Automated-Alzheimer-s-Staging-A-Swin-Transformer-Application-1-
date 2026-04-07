import React, { useState } from 'react';
import { User, Search, Calendar, Phone, Mail, Eye, FileText, Activity } from 'lucide-react';
import { useDoctorPatients } from '../../hooks/useApi';
import LoadingSpinner from '../../components/UI/LoadingSpinner';

const DoctorPatients = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [genderFilter, setGenderFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  
  const { data: patientsData, isLoading, error } = useDoctorPatients();

  if (isLoading) return <LoadingSpinner text="Loading patients..." />;
  if (error) return <div className="text-red-600 text-center py-8">Failed to load patients</div>;

  const patients = patientsData?.patients || [];

  const filteredPatients = patients.filter(patient => {
    const matchesSearch = patient.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         patient.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGender = genderFilter === 'all' || patient.gender === genderFilter;
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'active' && patient.isActive) ||
                         (statusFilter === 'inactive' && !patient.isActive);
    return matchesSearch && matchesGender && matchesStatus;
  });

  const handleViewProfile = (patient) => {
    setSelectedPatient(patient);
    setShowProfileModal(true);
  };

  const handleViewHistory = (patient) => {
    setSelectedPatient(patient);
    setShowHistoryModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Patients</h1>
          <p className="text-gray-600 mt-1">Manage your patient records and appointments</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="card">
        <div className="card-body">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search patients by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>
            
            {/* Gender Filter */}
            <div>
              <select
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value)}
                className="w-full py-2 px-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="all">All Genders</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            
            {/* Status Filter */}
            <div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full py-2 px-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-blue-500">
                <User className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Patients</p>
                <p className="text-2xl font-bold text-gray-900">{patients.length}</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-green-500">
                <Activity className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Patients</p>
                <p className="text-2xl font-bold text-gray-900">{patients.filter(p => p.isActive).length}</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-purple-500">
                <Calendar className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Recent Patients</p>
                <p className="text-2xl font-bold text-gray-900">
                  {patients.filter(p => {
                    const oneWeekAgo = new Date();
                    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
                    return new Date(p.createdAt) > oneWeekAgo;
                  }).length}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Patients List */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold text-gray-900">
            Patients ({filteredPatients.length})
          </h3>
        </div>
        <div className="card-body">
          {filteredPatients.length === 0 ? (
            <div className="text-center py-12">
              <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">
                {searchTerm ? 'No patients found matching your search' : 'No patients assigned yet'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredPatients.map((patient) => (
                <div key={patient._id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4 flex-1">
                      <div className="w-12 h-12 bg-primary-600 rounded-full flex items-center justify-center">
                        <span className="text-white font-semibold">
                          {patient.name?.charAt(0)?.toUpperCase()}
                        </span>
                      </div>
                      
                      <div className="flex-1">
                        <h4 className="text-lg font-semibold text-gray-900">{patient.name}</h4>
                        
                        <div className="mt-2 space-y-1">
                          <div className="flex items-center text-sm text-gray-600">
                            <Mail className="h-4 w-4 mr-2" />
                            {patient.email}
                          </div>
                          {patient.phone && (
                            <div className="flex items-center text-sm text-gray-600">
                              <Phone className="h-4 w-4 mr-2" />
                              {patient.phone}
                            </div>
                          )}
                          {patient.dateOfBirth && (
                            <div className="flex items-center text-sm text-gray-600">
                              <Calendar className="h-4 w-4 mr-2" />
                              Age: {new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear()} years
                            </div>
                          )}
                          {patient.gender && (
                            <div className="text-sm text-gray-600">
                              Gender: {patient.gender}
                            </div>
                          )}
                        </div>

                        <div className="mt-3">
                          <span className={`badge ${patient.isActive ? 'badge-success' : 'badge-gray'}`}>
                            {patient.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col space-y-2 ml-4">
                      <button 
                        onClick={() => handleViewProfile(patient)}
                        className="btn-primary flex items-center space-x-2 text-sm"
                      >
                        <Eye className="h-4 w-4" />
                        <span>View Profile</span>
                      </button>
                      <button 
                        onClick={() => handleViewHistory(patient)}
                        className="btn-secondary flex items-center space-x-2 text-sm"
                      >
                        <FileText className="h-4 w-4" />
                        <span>Medical History</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Patient Profile Modal */}
      {showProfileModal && selectedPatient && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border max-w-2xl shadow-lg rounded-md bg-white">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Patient Profile</h3>
              <button
                onClick={() => setShowProfileModal(false)}
                className="text-gray-500 hover:text-gray-700 text-xl"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-6">
              {/* Basic Info */}
              <div className="bg-primary-50 rounded-lg p-4">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-xl">
                      {selectedPatient.name?.charAt(0)?.toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-xl font-semibold text-primary-900">{selectedPatient.name}</h4>
                    <p className="text-primary-700">{selectedPatient.email}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedPatient.phone && (
                    <div>
                      <p className="text-sm font-medium text-primary-700">Phone</p>
                      <p className="text-primary-900">{selectedPatient.phone}</p>
                    </div>
                  )}
                  {selectedPatient.dateOfBirth && (
                    <div>
                      <p className="text-sm font-medium text-primary-700">Age</p>
                      <p className="text-primary-900">
                        {new Date().getFullYear() - new Date(selectedPatient.dateOfBirth).getFullYear()} years
                      </p>
                    </div>
                  )}
                  {selectedPatient.gender && (
                    <div>
                      <p className="text-sm font-medium text-primary-700">Gender</p>
                      <p className="text-primary-900">{selectedPatient.gender}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium text-primary-700">Status</p>
                    <span className={`badge ${selectedPatient.isActive ? 'badge-success' : 'badge-gray'}`}>
                      {selectedPatient.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Address */}
              {selectedPatient.address && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Address</h4>
                  <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedPatient.address}</p>
                </div>
              )}

              {/* Registration Info */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-3">Registration Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Registered On</p>
                    <p className="text-gray-900">{new Date(selectedPatient.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Last Updated</p>
                    <p className="text-gray-900">{new Date(selectedPatient.updatedAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button
                  onClick={() => setShowProfileModal(false)}
                  className="btn-secondary"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    setShowProfileModal(false);
                    handleViewHistory(selectedPatient);
                  }}
                  className="btn-primary"
                >
                  View Medical History
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Medical History Modal */}
      {showHistoryModal && selectedPatient && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border max-w-4xl shadow-lg rounded-md bg-white">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Medical History - {selectedPatient.name}</h3>
              <button
                onClick={() => setShowHistoryModal(false)}
                className="text-gray-500 hover:text-gray-700 text-xl"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-6">
              {/* Patient Summary */}
              <div className="bg-blue-50 rounded-lg p-4">
                <h4 className="font-semibold text-blue-900 mb-2">Patient Summary</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm font-medium text-blue-700">Total Appointments</p>
                    <p className="text-blue-900 font-semibold">0</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-blue-700">Last Visit</p>
                    <p className="text-blue-900">No visits yet</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-blue-700">Reports Generated</p>
                    <p className="text-blue-900 font-semibold">0</p>
                  </div>
                </div>
              </div>

              {/* Recent Appointments */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Recent Appointments</h4>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-gray-500 text-center py-8">No appointment history available</p>
                </div>
              </div>

              {/* Medical Reports */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Medical Reports</h4>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-gray-500 text-center py-8">No medical reports available</p>
                </div>
              </div>

              {/* Notes Section */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Doctor's Notes</h4>
                <textarea
                  placeholder="Add notes about this patient..."
                  rows="4"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                ></textarea>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button
                  onClick={() => setShowHistoryModal(false)}
                  className="btn-secondary"
                >
                  Close
                </button>
                <button className="btn-primary">
                  Save Notes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorPatients;
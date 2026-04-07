import React, { useState } from 'react';
import { Calendar, Clock, User, Stethoscope, Search, Star, DollarSign, MapPin, Phone } from 'lucide-react';
import { usePatientDoctors, useBookAppointment, useAvailableSlots } from '../../hooks/useApi';
import LoadingSpinner from '../../components/UI/LoadingSpinner';

const BookAppointment = () => {
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [reason, setReason] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('all');
  const [showBookingForm, setShowBookingForm] = useState(false);

  // API hooks
  const { data: doctorsData, isLoading: doctorsLoading, error: doctorsError } = usePatientDoctors({
    specialization: selectedSpecialization !== 'all' ? selectedSpecialization : undefined,
    search: searchTerm
  });
  
  const { data: slotsData } = useAvailableSlots({
    doctorId: selectedDoctor?._id,
    date: selectedDate
  });
  
  const bookAppointmentMutation = useBookAppointment();

  if (doctorsLoading) return <LoadingSpinner text="Loading doctors..." />;
  if (doctorsError) return <div className="text-red-600 text-center py-8">Failed to load doctors</div>;

  const doctors = doctorsData?.doctors || [];
  
  // Get unique specializations from doctors
  const specializations = ['all', ...new Set(doctors.map(d => d.specialization))];

  const filteredDoctors = doctors.filter(doctor => {
    const matchesSearch = doctor.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doctor.specialization?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpecialization = selectedSpecialization === 'all' || doctor.specialization === selectedSpecialization;
    return matchesSearch && matchesSpecialization;
  });

  const handleBookAppointment = () => {
    if (!selectedDoctor || !selectedDate || !selectedTime || !reason.trim()) {
      alert('Please fill in all required fields');
      return;
    }

    const appointmentData = {
      doctorId: selectedDoctor._id,
      appointmentDate: selectedDate,
      timeSlot: selectedTime,
      reason: reason.trim()
    };

    bookAppointmentMutation.mutate(appointmentData, {
      onSuccess: () => {
        // Reset form
        setSelectedDoctor(null);
        setSelectedDate('');
        setSelectedTime('');
        setReason('');
        setShowBookingForm(false);
      }
    });
  };

  const availableSlots = slotsData?.availableSlots || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Book Appointment</h1>
          <p className="text-gray-600 mt-1">Find and book appointments with qualified doctors</p>
        </div>
      </div>

      {!showBookingForm ? (
        <>
          {/* Search and Filters */}
          <div className="card">
            <div className="card-body">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search doctors by name or specialization..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
                
                {/* Specialization Filter */}
                <select
                  value={selectedSpecialization}
                  onChange={(e) => setSelectedSpecialization(e.target.value)}
                  className="form-input"
                >
                  {specializations.map(spec => (
                    <option key={spec} value={spec}>
                      {spec === 'all' ? 'All Specializations' : spec}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Doctors List */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredDoctors.map((doctor) => (
              <div key={doctor._id} className="card hover:shadow-lg transition-shadow">
                <div className="card-body">
                  <div className="flex items-start space-x-4">
                    <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center">
                      <Stethoscope className="h-8 w-8 text-white" />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{doctor.name}</h3>
                          <p className="text-primary-600 font-medium">{doctor.specialization}</p>
                          <p className="text-sm text-gray-600">{doctor.qualification}</p>
                        </div>
                        
                        <div className="text-right">
                          {doctor.consultationFee && (
                            <div className="flex items-center text-green-600 mt-1">
                              <DollarSign className="h-4 w-4" />
                              <span className="font-medium">{doctor.consultationFee}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="mt-3 space-y-2">
                        {doctor.phone && (
                          <div className="flex items-center text-sm text-gray-600">
                            <Phone className="h-4 w-4 mr-2" />
                            {doctor.phone}
                          </div>
                        )}
                        <div className="flex items-center text-sm text-gray-600">
                          <Calendar className="h-4 w-4 mr-2" />
                          {doctor.experience} years experience
                        </div>
                      </div>
                      
                      <button
                        onClick={() => {
                          setSelectedDoctor(doctor);
                          setShowBookingForm(true);
                        }}
                        className="btn-primary w-full mt-4"
                      >
                        Book Appointment
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredDoctors.length === 0 && (
            <div className="card">
              <div className="card-body text-center py-12">
                <Stethoscope className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No doctors found matching your criteria</p>
              </div>
            </div>
          )}
        </>
      ) : (
        /* Booking Form */
        <div className="max-w-2xl mx-auto">
          <div className="card">
            <div className="card-header">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Book Appointment</h3>
                <button
                  onClick={() => setShowBookingForm(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ← Back to Doctors
                </button>
              </div>
            </div>
            
            <div className="card-body space-y-6">
              {/* Selected Doctor Info */}
              <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-primary-600 rounded-full flex items-center justify-center">
                    <Stethoscope className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-primary-900">{selectedDoctor?.name}</h4>
                    <p className="text-primary-700">{selectedDoctor?.specialization}</p>
                    {selectedDoctor?.consultationFee && (
                      <p className="text-sm text-primary-600">Fee: ${selectedDoctor.consultationFee}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Date Selection */}
              <div>
                <label className="form-label">Select Date</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => {
                    setSelectedDate(e.target.value);
                    setSelectedTime(''); // Reset time when date changes
                  }}
                  min={new Date().toISOString().split('T')[0]}
                  className="form-input"
                />
                {selectedDate && availableSlots.length === 0 && (
                  <p className="text-sm text-red-600 mt-1">
                    Doctor is not available on this date. Please select another date.
                  </p>
                )}
              </div>

              {/* Time Selection */}
              {selectedDate && availableSlots.length > 0 && (
                <div>
                  <label className="form-label">Select Time</label>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {availableSlots.map(slot => (
                      <button
                        key={slot}
                        onClick={() => setSelectedTime(slot)}
                        className={`p-2 text-sm border rounded-lg transition-colors ${
                          selectedTime === slot
                            ? 'bg-primary-600 text-white border-primary-600'
                            : 'bg-white text-gray-700 border-gray-300 hover:border-primary-300'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Reason */}
              <div>
                <label className="form-label">Reason for Visit *</label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows="3"
                  className="form-input"
                  placeholder="Please describe your symptoms or reason for the appointment..."
                />
              </div>

              {/* Booking Summary */}
              {selectedDoctor && selectedDate && selectedTime && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <h5 className="font-medium text-gray-900 mb-2">Appointment Summary</h5>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p><span className="font-medium">Doctor:</span> {selectedDoctor.name}</p>
                    <p><span className="font-medium">Date:</span> {new Date(selectedDate).toLocaleDateString()}</p>
                    <p><span className="font-medium">Time:</span> {selectedTime}</p>
                    {selectedDoctor.consultationFee && (
                      <p><span className="font-medium">Consultation Fee:</span> ${selectedDoctor.consultationFee}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex space-x-4">
                <button
                  onClick={() => setShowBookingForm(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  onClick={handleBookAppointment}
                  disabled={!selectedDoctor || !selectedDate || !selectedTime || !reason.trim() || bookAppointmentMutation.isLoading}
                  className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {bookAppointmentMutation.isLoading ? 'Booking...' : 'Confirm Booking'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookAppointment;
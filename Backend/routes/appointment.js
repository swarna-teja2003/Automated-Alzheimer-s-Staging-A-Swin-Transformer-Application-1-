const express = require('express');
const { auth } = require('../middleware/auth');
const Appointment = require('../models/Appointment');
const User = require('../models/User');

const router = express.Router();

// @route   GET /api/appointment/available-slots
// @desc    Get available time slots for a doctor on a specific date
// @access  Private
router.get('/available-slots', auth, async (req, res) => {
  try {
    const { doctorId, date } = req.query;
    
    if (!doctorId || !date) {
      return res.status(400).json({ 
        success: false, 
        message: 'Doctor ID and date are required' 
      });
    }

    // Check if doctor exists
    const doctor = await User.findById(doctorId);
    if (!doctor || doctor.role !== 'doctor') {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    // Define available time slots (you can make this configurable per doctor)
    const allTimeSlots = [
      '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
      '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'
    ];

    // Get booked slots for the date
    const bookedAppointments = await Appointment.find({
      doctor: doctorId,
      appointmentDate: new Date(date),
      status: { $in: ['pending', 'accepted'] }
    }).select('timeSlot');

    const bookedSlots = bookedAppointments.map(apt => apt.timeSlot);
    const availableSlots = allTimeSlots.filter(slot => !bookedSlots.includes(slot));

    res.json({
      success: true,
      availableSlots,
      bookedSlots
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   PUT /api/appointment/:id/cancel
// @desc    Cancel appointment
// @access  Private
router.put('/:id/cancel', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const userRole = req.user.role;
    
    // Build query based on user role
    let query = { _id: id };
    if (userRole === 'patient') {
      query.patient = userId;
    } else if (userRole === 'doctor') {
      query.doctor = userId;
    }
    // Admin can cancel any appointment

    const appointment = await Appointment.findOneAndUpdate(
      query,
      { status: 'cancelled' },
      { new: true }
    ).populate('patient', 'name email')
     .populate('doctor', 'name specialization');

    if (!appointment) {
      return res.status(404).json({ 
        success: false, 
        message: 'Appointment not found or access denied' 
      });
    }

    res.json({
      success: true,
      message: 'Appointment cancelled successfully',
      appointment
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/appointment/:id
// @desc    Get appointment details
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const userRole = req.user.role;
    
    // Build query based on user role
    let query = { _id: id };
    if (userRole === 'patient') {
      query.patient = userId;
    } else if (userRole === 'doctor') {
      query.doctor = userId;
    }
    // Admin can view any appointment

    const appointment = await Appointment.findOne(query)
      .populate('patient', 'name email phone dateOfBirth gender address')
      .populate('doctor', 'name specialization qualification consultationFee')
      .populate('diseaseReport');

    if (!appointment) {
      return res.status(404).json({ 
        success: false, 
        message: 'Appointment not found or access denied' 
      });
    }

    res.json({
      success: true,
      appointment
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
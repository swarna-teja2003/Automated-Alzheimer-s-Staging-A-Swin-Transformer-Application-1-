const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const DiseaseReport = require('../models/DiseaseReport');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// @route   GET /api/patient/dashboard
// @desc    Get patient dashboard stats
// @access  Private (Patient only)
router.get('/dashboard', auth, authorize('patient'), async (req, res) => {
  try {
    const patientId = req.user._id;
    
    const totalAppointments = await Appointment.countDocuments({ patient: patientId });
    const pendingAppointments = await Appointment.countDocuments({ 
      patient: patientId, 
      status: 'pending' 
    });
    const completedAppointments = await Appointment.countDocuments({ 
      patient: patientId, 
      status: 'completed' 
    });
    const totalReports = await DiseaseReport.countDocuments({ patient: patientId });

    // Get recent appointments
    const recentAppointments = await Appointment.find({ patient: patientId })
      .populate('doctor', 'name specialization')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      stats: {
        totalAppointments,
        pendingAppointments,
        completedAppointments,
        totalReports
      },
      recentAppointments
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/patient/doctors
// @desc    Get all available doctors
// @access  Private (Patient only)
router.get('/doctors', auth, authorize('patient'), async (req, res) => {
  try {
    const { specialization, search } = req.query;
    const query = { role: 'doctor', isActive: true };
    
    if (specialization) {
      query.specialization = { $regex: specialization, $options: 'i' };
    }
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { specialization: { $regex: search, $options: 'i' } }
      ];
    }

    const doctors = await User.find(query)
      .select('name specialization experience qualification consultationFee avatar')
      .sort({ name: 1 });

    res.json({
      success: true,
      doctors
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/patient/appointments
// @desc    Book appointment
// @access  Private (Patient only)
router.post('/appointments', auth, authorize('patient'), async (req, res) => {
  try {
    const { doctorId, appointmentDate, timeSlot, reason } = req.body;
    
    // Check if doctor exists
    const doctor = await User.findById(doctorId);
    if (!doctor || doctor.role !== 'doctor') {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    // Check if time slot is available
    const existingAppointment = await Appointment.findOne({
      doctor: doctorId,
      appointmentDate: new Date(appointmentDate),
      timeSlot,
      status: { $in: ['pending', 'accepted'] }
    });

    if (existingAppointment) {
      return res.status(400).json({ 
        success: false, 
        message: 'Time slot is already booked' 
      });
    }

    const appointment = new Appointment({
      patient: req.user._id,
      doctor: doctorId,
      appointmentDate: new Date(appointmentDate),
      timeSlot,
      reason
    });

    await appointment.save();
    await appointment.populate('doctor', 'name specialization');

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      appointment
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/patient/appointments
// @desc    Get patient's appointments
// @access  Private (Patient only)
router.get('/appointments', auth, authorize('patient'), async (req, res) => {
  try {
    const { status = 'all', page = 1, limit = 10 } = req.query;
    const patientId = req.user._id;
    
    const query = { patient: patientId };
    if (status !== 'all') {
      query.status = status;
    }

    const appointments = await Appointment.find(query)
      .populate('doctor', 'name specialization consultationFee')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ appointmentDate: -1 });

    const total = await Appointment.countDocuments(query);

    res.json({
      success: true,
      appointments,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/patient/reports
// @desc    Get patient's disease reports
// @access  Private (Patient only)
router.get('/reports', auth, authorize('patient'), async (req, res) => {
  try {
    const patientId = req.user._id;
    
    const reports = await DiseaseReport.find({ patient: patientId })
      .populate('doctor', 'name specialization')
      .populate('appointment', 'appointmentDate')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      reports
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/patient/reports/:id/pdf
// @desc    Generate PDF report
// @access  Private (Patient only)
router.get('/reports/:id/pdf', auth, authorize('patient'), async (req, res) => {
  try {
    const { id } = req.params;
    const patientId = req.user._id;
    
    const report = await DiseaseReport.findOne({ _id: id, patient: patientId })
      .populate('patient', 'name email phone dateOfBirth gender')
      .populate('doctor', 'name specialization qualification');

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    // Create PDF
    const doc = new PDFDocument();
    const filename = `medical-report-${id}.pdf`;
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    doc.pipe(res);

    // PDF Content
    doc.fontSize(24).fillColor('#2563eb').text('Medical Report', { align: 'center' });
    doc.moveDown();
    
    doc.fontSize(12).fillColor('#666666')
      .text(`Report ID: ${report._id}`, { align: 'right' })
      .text(`Report Date: ${report.createdAt.toDateString()}`, { align: 'right' });
    doc.moveDown();
    
    doc.fontSize(16).fillColor('#1f2937').text('Patient Information', { underline: true });
    doc.fontSize(12).fillColor('#374151')
      .text(`Name: ${report.patient.name}`)
      .text(`Email: ${report.patient.email}`)
      .text(`Phone: ${report.patient.phone || 'N/A'}`)
      .text(`Date of Birth: ${report.patient.dateOfBirth ? report.patient.dateOfBirth.toDateString() : 'N/A'}`)
      .text(`Gender: ${report.patient.gender || 'N/A'}`);
    doc.moveDown();
    
    doc.fontSize(16).fillColor('#1f2937').text('Doctor Information', { underline: true });
    doc.fontSize(12).fillColor('#374151')
      .text(`Name: Dr. ${report.doctor.name}`)
      .text(`Specialization: ${report.doctor.specialization || 'General Medicine'}`)
      .text(`Qualification: ${report.doctor.qualification || 'MD'}`);
    doc.moveDown();

    // MRI Image Section
    if (report.diseaseImage) {
      doc.fontSize(16).fillColor('#1f2937').text('MRI Scan Image', { underline: true });
      doc.moveDown();
      
      try {
        const fs = require('fs');
        const path = require('path');
        
        // Try to find the image file
        let imagePath = report.diseaseImage;
        if (!path.isAbsolute(imagePath)) {
          imagePath = path.join(__dirname, '..', 'uploads', path.basename(report.diseaseImage));
        }
        
        if (fs.existsSync(imagePath)) {
          // Add image to PDF
          const imageWidth = 200;
          const imageHeight = 150;
          const pageWidth = doc.page.width - 100; // Account for margins
          const xPosition = (pageWidth - imageWidth) / 2 + 50; // Center the image
          
          doc.image(imagePath, xPosition, doc.y, {
            width: imageWidth,
            height: imageHeight,
            align: 'center'
          });
          doc.moveDown(8); // Move down to account for image height
        } else {
          doc.fontSize(12).fillColor('#ef4444')
            .text('MRI image file not found on server', { align: 'center' });
          doc.moveDown();
        }
      } catch (imageError) {
        console.error('Error adding image to PDF:', imageError);
        doc.fontSize(12).fillColor('#ef4444')
          .text('Error loading MRI image', { align: 'center' });
        doc.moveDown();
      }
    }
    
    doc.fontSize(16).fillColor('#1f2937').text('AI Disease Prediction', { underline: true });
    doc.fontSize(14).fillColor('#7c3aed')
      .text(`Predicted Class: ${report.prediction.predictedClass}`)
      .text(`Confidence Level: ${(report.prediction.confidence * 100).toFixed(2)}%`);
    doc.moveDown();

    // Class Probabilities
    if (report.prediction.classProbabilities) {
      doc.fontSize(14).fillColor('#1f2937').text('Class Probabilities:', { underline: true });
      doc.fontSize(12).fillColor('#374151');
      
      // Convert MongoDB Map to plain object if needed
      const probabilities = report.prediction.classProbabilities instanceof Map 
        ? Object.fromEntries(report.prediction.classProbabilities)
        : report.prediction.classProbabilities;
      
      Object.entries(probabilities).forEach(([className, probability]) => {
        const percentage = (probability * 100).toFixed(1);
        doc.text(`• ${className}: ${percentage}%`);
      });
      doc.moveDown();
    }

    // Symptoms
    if (report.symptoms && report.symptoms.length > 0) {
      doc.fontSize(16).fillColor('#1f2937').text('Observed Symptoms', { underline: true });
      doc.fontSize(12).fillColor('#374151');
      report.symptoms.forEach(symptom => {
        doc.text(`• ${symptom}`);
      });
      doc.moveDown();
    }
    
    doc.fontSize(16).fillColor('#1f2937').text('Clinical Diagnosis', { underline: true });
    doc.fontSize(12).fillColor('#374151').text(report.diagnosis, { align: 'justify' });
    doc.moveDown();
    
    doc.fontSize(16).fillColor('#1f2937').text('Treatment Recommendations', { underline: true });
    doc.fontSize(12).fillColor('#374151').text(report.recommendations, { align: 'justify' });
    doc.moveDown();
    
    doc.fontSize(16).fillColor('#1f2937').text('Severity Assessment', { underline: true });
    const severityColors = {
      low: '#10b981',
      medium: '#f59e0b', 
      high: '#f97316',
      critical: '#ef4444'
    };
    doc.fontSize(14).fillColor(severityColors[report.severity] || '#374151')
      .text(report.severity.toUpperCase());
    doc.moveDown();
    
    if (report.followUpRequired) {
      doc.fontSize(16).fillColor('#1f2937').text('Follow-up Required', { underline: true });
      doc.fontSize(12).fillColor('#f97316');
      if (report.followUpDate) {
        doc.text(`Scheduled Date: ${report.followUpDate.toDateString()}`);
      } else {
        doc.text('Follow-up appointment recommended');
      }
      doc.moveDown();
    }

    // Additional Notes
    if (report.additionalNotes) {
      doc.fontSize(16).fillColor('#1f2937').text('Additional Notes', { underline: true });
      doc.fontSize(12).fillColor('#374151').text(report.additionalNotes, { align: 'justify' });
      doc.moveDown();
    }

    // Footer
    doc.fontSize(10).fillColor('#9ca3af')
      .text('This report was generated by AI-assisted medical analysis system.', { align: 'center' })
      .text('Please consult with qualified medical professionals for treatment decisions.', { align: 'center' });

    doc.end();
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
const express = require('express');
const multer = require('multer');
const { auth, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const DiseaseReport = require('../models/DiseaseReport');
const axios = require('axios');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// @route   GET /api/doctor/dashboard
// @desc    Get doctor dashboard stats
// @access  Private (Doctor only)
router.get('/dashboard', auth, authorize('doctor'), async (req, res) => {
  try {
    const doctorId = req.user._id;
    
    const totalPatients = await User.countDocuments({ 
      _id: { $in: await Appointment.distinct('patient', { doctor: doctorId }) }
    });
    
    const totalAppointments = await Appointment.countDocuments({ doctor: doctorId });
    const pendingAppointments = await Appointment.countDocuments({ 
      doctor: doctorId, 
      status: 'pending' 
    });
    const completedAppointments = await Appointment.countDocuments({ 
      doctor: doctorId, 
      status: 'completed' 
    });
    const totalReports = await DiseaseReport.countDocuments({ doctor: doctorId });

    res.json({
      success: true,
      stats: {
        totalPatients,
        totalAppointments,
        pendingAppointments,
        completedAppointments,
        totalReports
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/doctor/appointments
// @desc    Get doctor's appointments
// @access  Private (Doctor only)
router.get('/appointments', auth, authorize('doctor'), async (req, res) => {
  try {
    const { status = 'all', page = 1, limit = 10 } = req.query;
    const doctorId = req.user._id;
    
    const query = { doctor: doctorId };
    if (status !== 'all') {
      query.status = status;
    }

    const appointments = await Appointment.find(query)
      .populate('patient', 'name email phone dateOfBirth gender')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ appointmentDate: 1 });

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

// @route   PUT /api/doctor/appointments/:id/status
// @desc    Update appointment status
// @access  Private (Doctor only)
router.put('/appointments/:id/status', auth, authorize('doctor'), async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    
    const appointment = await Appointment.findOneAndUpdate(
      { _id: id, doctor: req.user._id },
      { status, notes },
      { new: true }
    ).populate('patient', 'name email');

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    res.json({
      success: true,
      message: 'Appointment status updated successfully',
      appointment
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/doctor/patients
// @desc    Get doctor's patients
// @access  Private (Doctor only)
router.get('/patients', auth, authorize('doctor'), async (req, res) => {
  try {
    const doctorId = req.user._id;
    
    const patientIds = await Appointment.distinct('patient', { doctor: doctorId });
    const patients = await User.find({ 
      _id: { $in: patientIds },
      role: 'patient'
    }).select('-password');

    res.json({
      success: true,
      patients
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/doctor/patients/:id
// @desc    Get patient details
// @access  Private (Doctor only)
router.get('/patients/:id', auth, authorize('doctor'), async (req, res) => {
  try {
    const { id } = req.params;
    const doctorId = req.user._id;
    
    // Check if doctor has appointments with this patient
    const hasAppointment = await Appointment.findOne({ 
      patient: id, 
      doctor: doctorId 
    });
    
    if (!hasAppointment) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. No appointments with this patient.' 
      });
    }

    const patient = await User.findById(id).select('-password');
    const appointments = await Appointment.find({ 
      patient: id, 
      doctor: doctorId 
    }).sort({ createdAt: -1 });
    
    const reports = await DiseaseReport.find({ 
      patient: id, 
      doctor: doctorId 
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      patient,
      appointments,
      reports
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/doctor/disease-prediction
// @desc    Predict disease from image
// @access  Private (Doctor only)
router.post('/disease-prediction', auth, authorize('doctor'), upload.single('diseaseImage'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Disease image is required' });
    }

    const { patientId, symptoms, diagnosis, recommendations, severity, followUpRequired, followUpDate, additionalNotes } = req.body;
    
    // Validate required fields for report generation
    if (!patientId || !diagnosis || !recommendations) {
      return res.status(400).json({ 
        success: false, 
        message: 'Patient ID, diagnosis, and recommendations are required' 
      });
    }
    
    let prediction;
    let modelStatus = 'active';
    let warning = null;
    
    try {
      // Call ML model API for prediction using the FastAPI service
      const FormData = require('form-data');
      const formData = new FormData();
      const fs = require('fs');
      
      // Since we're using diskStorage, read the file from disk
      const fileBuffer = fs.readFileSync(req.file.path);
      
      // Create a readable stream from the buffer
      const { Readable } = require('stream');
      const bufferStream = new Readable();
      bufferStream.push(fileBuffer);
      bufferStream.push(null);
      
      formData.append('file', bufferStream, {
        filename: req.file.originalname,
        contentType: req.file.mimetype,
        knownLength: fileBuffer.length
      });
      
      console.log('Calling ML API at:', process.env.ML_MODEL_URL);
      console.log('Image details:', {
        filename: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        path: req.file.path,
        bufferLength: fileBuffer.length
      });
      
      const mlResponse = await axios.post(`${process.env.ML_MODEL_URL}/predict`, formData, {
        headers: {
          ...formData.getHeaders(),
          'Accept': 'application/json'
        },
        timeout: 30000, // 30 second timeout
        maxContentLength: Infinity,
        maxBodyLength: Infinity
      });
      
      console.log('ML API Response:', mlResponse.data);
      
      if (mlResponse.data && mlResponse.data.predicted_class) {
        prediction = {
          predictedClass: mlResponse.data.predicted_class,
          confidence: mlResponse.data.confidence,
          classProbabilities: mlResponse.data.class_probabilities
        };
      } else {
        throw new Error('Invalid ML API response format');
      }
      
    } catch (mlError) {
      console.error('ML API Error:', mlError.message);
      console.error('ML API Details:', mlError.response?.data);
      
      // Fallback prediction for demo
      prediction = {
        predictedClass: 'Mild Demented',
        confidence: 0.85,
        classProbabilities: {
          'Non Demented': 0.05,
          'Very Mild Demented': 0.10,
          'Mild Demented': 0.85,
          'Moderate Demented': 0.00
        }
      };
      
      modelStatus = 'fallback';
      warning = `ML service unavailable (${mlError.message}). Using demo prediction.`;
    }

    // Create disease report
    const report = new DiseaseReport({
      patient: patientId,
      doctor: req.user._id,
      diseaseImage: req.file.path || req.file.filename,
      prediction,
      symptoms: symptoms ? symptoms.split(',').map(s => s.trim()).filter(s => s) : [],
      diagnosis,
      recommendations,
      severity: severity || 'medium',
      followUpRequired: followUpRequired === 'true' || followUpRequired === true,
      followUpDate: (followUpRequired === 'true' || followUpRequired === true) && followUpDate ? new Date(followUpDate) : null,
      additionalNotes: additionalNotes || ''
    });

    await report.save();

    // Populate the report with patient and doctor details for response
    await report.populate('patient', 'name email');
    await report.populate('doctor', 'name specialization');

    res.json({
      success: true,
      message: 'Disease prediction and report generated successfully',
      prediction: {
        ...prediction,
        model_status: modelStatus
      },
      metadata: {
        timestamp: new Date().toISOString(),
        imageSize: req.file.size,
        imageType: req.file.mimetype
      },
      warning,
      report: {
        id: report._id,
        patient: report.patient,
        doctor: report.doctor,
        createdAt: report.createdAt
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error during prediction' });
  }
});

// @route   GET /api/doctor/reports/:id/pdf
// @desc    Generate PDF report with MRI image (Doctor access)
// @access  Private (Doctor only)
router.get('/reports/:id/pdf', auth, authorize('doctor'), async (req, res) => {
  try {
    const { id } = req.params;
    const doctorId = req.user._id;
    
    const report = await DiseaseReport.findOne({ _id: id, doctor: doctorId })
      .populate('patient', 'name email phone dateOfBirth gender')
      .populate('doctor', 'name specialization qualification');

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    // Create PDF
    const doc = new PDFDocument({ margin: 50 });
    const filename = `disease-analysis-report-${id}.pdf`;
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    doc.pipe(res);

    // Header
    doc.fontSize(24).fillColor('#2563eb').text('AI Disease Analysis Report', { align: 'center' });
    doc.moveDown();
    
    // Report metadata
    doc.fontSize(12).fillColor('#666666')
      .text(`Report ID: ${report._id}`, { align: 'right' })
      .text(`Generated: ${new Date().toLocaleString()}`, { align: 'right' });
    doc.moveDown();

    // Patient Information
    doc.fontSize(16).fillColor('#1f2937').text('Patient Information', { underline: true });
    doc.fontSize(12).fillColor('#374151')
      .text(`Name: ${report.patient.name}`)
      .text(`Email: ${report.patient.email}`)
      .text(`Phone: ${report.patient.phone || 'N/A'}`)
      .text(`Date of Birth: ${report.patient.dateOfBirth ? report.patient.dateOfBirth.toDateString() : 'N/A'}`)
      .text(`Gender: ${report.patient.gender || 'N/A'}`);
    doc.moveDown();
    
    // Doctor Information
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
    
    // AI Prediction Results
    doc.fontSize(16).fillColor('#1f2937').text('AI Prediction Results', { underline: true });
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
    
    // Clinical Diagnosis
    doc.fontSize(16).fillColor('#1f2937').text('Clinical Diagnosis', { underline: true });
    doc.fontSize(12).fillColor('#374151').text(report.diagnosis, { align: 'justify' });
    doc.moveDown();
    
    // Treatment Recommendations
    doc.fontSize(16).fillColor('#1f2937').text('Treatment Recommendations', { underline: true });
    doc.fontSize(12).fillColor('#374151').text(report.recommendations, { align: 'justify' });
    doc.moveDown();
    
    // Severity Assessment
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
    
    // Follow-up Information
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
      .text('Please consult with qualified medical professionals for treatment decisions.', { align: 'center' })
      .text(`Report Date: ${report.createdAt.toDateString()}`, { align: 'center' });

    doc.end();
  } catch (error) {
    console.error('PDF generation error:', error);
    res.status(500).json({ success: false, message: 'Failed to generate PDF report' });
  }
});

module.exports = router;
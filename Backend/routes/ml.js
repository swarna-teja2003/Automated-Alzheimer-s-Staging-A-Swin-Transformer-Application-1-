const express = require('express');
const multer = require('multer');
const { auth, authorize } = require('../middleware/auth');
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

const router = express.Router();

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// @route   POST /api/ml/predict
// @desc    Predict disease from uploaded image
// @access  Private (Doctor only)
router.post('/predict', auth, authorize('doctor'), upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        success: false, 
        message: 'Image file is required' 
      });
    }

    const { patientId, symptoms, notes } = req.body;

    // Prepare form data for ML model API
    const formData = new FormData();
    formData.append('file', req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype
    });

    try {
      // Call the FastAPI ML model service
      const mlResponse = await axios.post(
        `${process.env.ML_MODEL_URL}/predict`, 
        formData,
        {
          headers: {
            ...formData.getHeaders(),
          },
          timeout: 30000 // 30 seconds timeout
        }
      );

      // Store prediction in database (optional)
      const predictionData = {
        doctorId: req.user.id,
        patientId: patientId || null,
        imageFileName: req.file.originalname,
        prediction: mlResponse.data,
        symptoms: symptoms || '',
        notes: notes || '',
        timestamp: new Date()
      };

      // You can save to database here if needed
      // const savedPrediction = await PredictionModel.create(predictionData);

      res.json({
        success: true,
        prediction: mlResponse.data,
        metadata: {
          doctorId: req.user.id,
          patientId: patientId,
          timestamp: new Date().toISOString(),
          imageSize: req.file.size,
          imageType: req.file.mimetype
        }
      });

    } catch (mlError) {
      console.error('ML Model API Error:', mlError.message);
      console.error('ML Model API URL:', process.env.ML_MODEL_URL);
      
      // Enhanced fallback prediction
      const fallbackPrediction = {
        predicted_class: 'Mild Demented',
        confidence: 0.85,
        class_probabilities: {
          'Non Demented': 0.05,
          'Very Mild Demented': 0.10,
          'Mild Demented': 0.85,
          'Moderate Demented': 0.00
        },
        model_status: 'fallback',
        message: 'ML service unavailable - using demo prediction'
      };

      console.log('Sending fallback prediction:', fallbackPrediction);

      res.json({
        success: true,
        prediction: fallbackPrediction,
        warning: 'ML model service is currently unavailable. Using fallback prediction for demonstration.',
        metadata: {
          doctorId: req.user.id,
          patientId: patientId,
          timestamp: new Date().toISOString(),
          imageSize: req.file.size,
          imageType: req.file.mimetype,
          fallbackUsed: true
        }
      });
    }
  } catch (error) {
    console.error('Prediction Error:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      file: req.file ? 'File present' : 'No file',
      body: req.body
    });
    
    res.status(500).json({ 
      success: false, 
      message: 'Error processing image prediction',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/ml/health
// @desc    Check ML model service health
// @access  Private (Doctor only)
router.get('/health', auth, authorize('doctor'), async (req, res) => {
  try {
    const healthResponse = await axios.get(
      `${process.env.ML_MODEL_URL}/health`,
      { timeout: 5000 }
    );

    res.json({
      success: true,
      mlServiceStatus: 'online',
      details: healthResponse.data
    });
  } catch (error) {
    res.json({
      success: false,
      mlServiceStatus: 'offline',
      message: 'ML model service is not available'
    });
  }
});

// @route   GET /api/ml/model-info
// @desc    Get ML model information
// @access  Private (Doctor only)
router.get('/model-info', auth, authorize('doctor'), async (req, res) => {
  try {
    res.json({
      success: true,
      modelInfo: {
        name: 'Swin Transformer Alzheimer Classification',
        version: '1.0.0',
        classes: [
          'Non Demented',
          'Very Mild Demented', 
          'Mild Demented',
          'Moderate Demented'
        ],
        description: 'AI model for Alzheimer\'s disease classification from MRI scans',
        accuracy: '94.5%',
        features: [
          'GradCAM visualization',
          'Confidence scoring',
          'Multi-class probability output'
        ]
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ 
      success: false, 
      message: 'Error retrieving model information' 
    });
  }
});

module.exports = router;
const mongoose = require('mongoose');

const diseaseReportSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  appointment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment'
  },
  diseaseImage: {
    type: String,
    required: true
  },
  prediction: {
    predictedClass: {
      type: String,
      required: true
    },
    confidence: {
      type: Number,
      required: true
    },
    classProbabilities: {
      type: Map,
      of: Number
    },
    heatmapUrl: String,
    visualizationUrl: String
  },
  symptoms: [{
    type: String
  }],
  diagnosis: {
    type: String,
    required: true
  },
  recommendations: {
    type: String,
    required: true
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    required: true
  },
  followUpRequired: {
    type: Boolean,
    default: false
  },
  followUpDate: {
    type: Date
  },
  additionalNotes: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('DiseaseReport', diseaseReportSchema);
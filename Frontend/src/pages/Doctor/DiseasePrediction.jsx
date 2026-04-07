import React, { useState, useCallback, useEffect } from 'react';
import { Brain, Upload, User, FileText, Camera, Download, Eye, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';
import { mlAPI, doctorAPI } from '../../services/api';

const DiseasePrediction = () => {
  const [selectedPatient, setSelectedPatient] = useState('');
  const [uploadedImage, setUploadedImage] = useState(null);
  const [predictionResult, setPredictionResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [symptoms, setSymptoms] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [recommendations, setRecommendations] = useState('');
  const [severity, setSeverity] = useState('low');
  const [followUpRequired, setFollowUpRequired] = useState(false);
  const [followUpDate, setFollowUpDate] = useState('');
  const [patients, setPatients] = useState([]);
  const [isLoadingPatients, setIsLoadingPatients] = useState(true);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [recentPredictions, setRecentPredictions] = useState([]);
  const [lastGeneratedReportId, setLastGeneratedReportId] = useState(null);

  // Fetch patients on component mount
  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      setIsLoadingPatients(true);
      const response = await doctorAPI.getPatients();
      if (response.data.success) {
        setPatients(response.data.patients);
      } else {
        toast.error('Failed to load patients');
      }
    } catch (error) {
      console.error('Error fetching patients:', error);
      toast.error('Failed to load patients');
      // Fallback to mock data if API fails
      setPatients([
        { _id: '1', name: 'John Doe', age: 65, gender: 'Male' },
        { _id: '2', name: 'Jane Smith', age: 72, gender: 'Female' },
        { _id: '3', name: 'Mike Johnson', age: 58, gender: 'Male' },
        { _id: '4', name: 'Sarah Wilson', age: 69, gender: 'Female' }
      ]);
    } finally {
      setIsLoadingPatients(false);
    }
  };

  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setUploadedImage({
          file,
          preview: reader.result,
          name: file.name,
          size: file.size
        });
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif']
    },
    multiple: false
  });

  const handleAnalyzeImage = async () => {
    if (!uploadedImage || !selectedPatient) {
      alert('Please select a patient and upload an image');
      return;
    }

    setIsAnalyzing(true);
    
    try {
      // Prepare form data
      const formData = new FormData();
      formData.append('image', uploadedImage.file);
      formData.append('patientId', selectedPatient);
      formData.append('symptoms', symptoms);
      formData.append('notes', 'Disease prediction analysis');

      console.log('Sending prediction request...', {
        fileName: uploadedImage.file.name,
        fileSize: uploadedImage.file.size,
        patientId: selectedPatient
      });

      // Call the ML prediction API using the existing API service
      const response = await mlAPI.predict(formData);
      const data = response.data;

      console.log('Prediction response:', data);

      if (data.success) {
        // Transform API response to match frontend format
        const transformedResult = {
          predictedClass: data.prediction.predicted_class,
          confidence: data.prediction.confidence,
          classProbabilities: data.prediction.class_probabilities,
          modelStatus: data.prediction.model_status || 'active',
          metadata: data.metadata,
          warning: data.warning || null
        };
        
        setPredictionResult(transformedResult);
        
        // Show success toast
        toast.success(`🧠 Analysis complete: ${transformedResult.predictedClass}`);
        
        // Show warning if fallback was used
        if (data.warning) {
          toast('⚠️ ' + data.warning, {
            icon: '⚠️',
            style: {
              background: '#FEF3C7',
              color: '#92400E',
              border: '1px solid #F59E0B'
            }
          });
        }
      } else {
        throw new Error(data.message || 'Prediction failed');
      }
    } catch (error) {
      console.error('Prediction error:', error);
      console.error('Error response:', error.response);
      console.error('Error data:', error.response?.data);
      
      // Show error toast
      const errorMessage = error.response?.data?.message || error.message || 'Unknown error';
      toast.error(`Analysis failed: ${errorMessage}`);
      
      // Fallback to mock prediction on error
      const mockPrediction = {
        predictedClass: 'Mild Demented',
        confidence: 0.85,
        classProbabilities: {
          'Non Demented': 0.05,
          'Very Mild Demented': 0.10,
          'Mild Demented': 0.85,
          'Moderate Demented': 0.00
        },
        modelStatus: 'error',
        warning: `API Error: ${errorMessage}`
      };
      
      setPredictionResult(mockPrediction);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGenerateReport = async () => {
    if (!predictionResult || !selectedPatient) {
      toast.error('Please complete the analysis first');
      return;
    }

    if (!diagnosis.trim()) {
      toast.error('Please enter a clinical diagnosis');
      return;
    }

    if (!recommendations.trim()) {
      toast.error('Please enter treatment recommendations');
      return;
    }

    if (followUpRequired && !followUpDate) {
      toast.error('Please select a follow-up date');
      return;
    }

    setIsGeneratingReport(true);
    
    try {
      // Prepare form data for report generation
      const formData = new FormData();
      formData.append('diseaseImage', uploadedImage.file);
      formData.append('patientId', selectedPatient);
      formData.append('symptoms', symptoms);
      formData.append('diagnosis', diagnosis);
      formData.append('recommendations', recommendations);
      formData.append('severity', severity);
      formData.append('followUpRequired', followUpRequired);
      if (followUpRequired && followUpDate) {
        formData.append('followUpDate', followUpDate);
      }

      console.log('Generating report with data:', {
        patientId: selectedPatient,
        symptoms,
        diagnosis,
        recommendations,
        severity,
        followUpRequired,
        followUpDate
      });

      // Call the disease prediction API which also creates the report
      const response = await doctorAPI.predictDisease(formData);
      
      if (response.data.success) {
        toast.success('🎉 Report generated successfully! It will be available in the patient portal.');
        
        // Store the report ID for PDF download
        if (response.data.report && response.data.report.id) {
          setLastGeneratedReportId(response.data.report.id);
        }
        
        // Update prediction result with the new data
        const newPredictionResult = {
          predictedClass: response.data.prediction.predictedClass,
          confidence: response.data.prediction.confidence,
          classProbabilities: response.data.prediction.classProbabilities,
          modelStatus: response.data.prediction.model_status || 'active',
          metadata: response.data.metadata,
          warning: response.data.warning || null
        };
        
        setPredictionResult(newPredictionResult);
        
        // Add to recent predictions
        const selectedPatientData = patients.find(p => p._id === selectedPatient);
        const newPrediction = {
          patient: selectedPatientData?.name || 'Unknown Patient',
          prediction: newPredictionResult.predictedClass,
          confidence: `${(newPredictionResult.confidence * 100).toFixed(0)}%`,
          date: new Date().toISOString().split('T')[0]
        };
        
        setRecentPredictions(prev => [newPrediction, ...prev.slice(0, 4)]);
        
        // Reset form
        setSymptoms('');
        setDiagnosis('');
        setRecommendations('');
        setSeverity('low');
        setFollowUpRequired(false);
        setFollowUpDate('');
        
        // Show warning if fallback was used
        if (response.data.warning) {
          toast('⚠️ ' + response.data.warning, {
            icon: '⚠️',
            style: {
              background: '#FEF3C7',
              color: '#92400E',
              border: '1px solid #F59E0B'
            }
          });
        }
      } else {
        throw new Error(response.data.message || 'Report generation failed');
      }
    } catch (error) {
      console.error('Report generation error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to generate report';
      toast.error(`Report generation failed: ${errorMessage}`);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const handleDownloadAnalysis = async () => {
    // Check if we have a generated report ID from the last report generation
    if (!lastGeneratedReportId) {
      toast.error('Please generate a report first to download PDF');
      return;
    }

    try {
      toast.loading('Generating PDF report...', { id: 'pdf-download' });
      
      const response = await doctorAPI.downloadReportPDF(lastGeneratedReportId);
      
      // Create blob and download PDF
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      
      const selectedPatientData = patients.find(p => p._id === selectedPatient);
      const link = document.createElement('a');
      link.href = url;
      link.download = `disease-analysis-${selectedPatientData?.name?.replace(/\s+/g, '-') || 'patient'}-${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success('📄 PDF report downloaded successfully!', { id: 'pdf-download' });
    } catch (error) {
      console.error('PDF download error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to download PDF';
      toast.error(`Failed to download PDF: ${errorMessage}`, { id: 'pdf-download' });
    }
  };

  const getSeverityColor = (severity) => {
    const colors = {
      low: 'text-green-600 bg-green-100',
      medium: 'text-yellow-600 bg-yellow-100',
      high: 'text-orange-600 bg-orange-100',
      critical: 'text-red-600 bg-red-100'
    };
    return colors[severity] || colors.low;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Brain className="h-8 w-8 text-primary-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">AI Disease Prediction</h1>
            <p className="text-gray-600 mt-1">Analyze medical images using advanced AI models</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column - Input */}
        <div className="space-y-6">
          {/* Patient Selection */}
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <User className="h-5 w-5 mr-2" />
                Select Patient
              </h3>
            </div>
            <div className="card-body">
              <select
                value={selectedPatient}
                onChange={(e) => setSelectedPatient(e.target.value)}
                className="form-input w-full"
                disabled={isLoadingPatients}
              >
                <option value="">
                  {isLoadingPatients ? 'Loading patients...' : 'Choose a patient...'}
                </option>
                {patients.map((patient) => (
                  <option key={patient._id} value={patient._id}>
                    {patient.name} - {patient.age} years, {patient.gender}
                  </option>
                ))}
              </select>
              {isLoadingPatients && (
                <div className="mt-2 flex items-center space-x-2 text-sm text-gray-500">
                  <div className="loading-spinner"></div>
                  <span>Loading patients...</span>
                </div>
              )}
            </div>
          </div>

          {/* Image Upload */}
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <Camera className="h-5 w-5 mr-2" />
                Upload Medical Image
              </h3>
            </div>
            <div className="card-body">
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                  isDragActive
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <input {...getInputProps()} />
                {uploadedImage ? (
                  <div className="space-y-4">
                    <img
                      src={uploadedImage.preview}
                      alt="Uploaded"
                      className="max-h-48 mx-auto rounded-lg"
                    />
                    <div>
                      <p className="text-sm font-medium text-gray-900">{uploadedImage.name}</p>
                      <p className="text-xs text-gray-500">
                        {(uploadedImage.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setUploadedImage(null);
                        setPredictionResult(null);
                      }}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Remove Image
                    </button>
                  </div>
                ) : (
                  <div>
                    <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-2">
                      {isDragActive
                        ? 'Drop the image here...'
                        : 'Drag & drop an MRI scan here, or click to select'}
                    </p>
                    <p className="text-xs text-gray-500">Supports: JPG, PNG, GIF (Max 10MB)</p>
                  </div>
                )}
              </div>

              {uploadedImage && selectedPatient && (
                <div className="mt-4">
                  <button
                    onClick={handleAnalyzeImage}
                    disabled={isAnalyzing}
                    className="btn-primary w-full flex items-center justify-center space-x-2"
                  >
                    {isAnalyzing ? (
                      <>
                        <div className="loading-spinner"></div>
                        <span>Analyzing...</span>
                      </>
                    ) : (
                      <>
                        <Brain className="h-5 w-5" />
                        <span>Analyze with AI</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column - Results */}
        <div className="space-y-6">
          {/* Prediction Results */}
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <Brain className="h-5 w-5 mr-2" />
                AI Prediction Results
              </h3>
            </div>
            <div className="card-body">
              {predictionResult ? (
                <div className="space-y-4">
                  {/* Model Status Indicator */}
                  <div className="flex items-center space-x-2 mb-4">
                    {predictionResult.modelStatus === 'active' ? (
                      <div className="flex items-center space-x-2 text-green-600">
                        <CheckCircle className="h-4 w-4" />
                        <span className="text-sm font-medium">AI Model Active</span>
                      </div>
                    ) : predictionResult.modelStatus === 'fallback' ? (
                      <div className="flex items-center space-x-2 text-yellow-600">
                        <AlertCircle className="h-4 w-4" />
                        <span className="text-sm font-medium">Demo Mode</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2 text-red-600">
                        <XCircle className="h-4 w-4" />
                        <span className="text-sm font-medium">Model Error</span>
                      </div>
                    )}
                  </div>

                  {/* Warning Message */}
                  {predictionResult.warning && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                      <div className="flex items-start space-x-2">
                        <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
                        <p className="text-sm text-yellow-800">{predictionResult.warning}</p>
                      </div>
                    </div>
                  )}

                  {/* Main Prediction */}
                  <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-lg font-semibold text-primary-900">
                        {predictionResult.predictedClass}
                      </h4>
                      <span className="text-2xl font-bold text-primary-600">
                        {(predictionResult.confidence * 100).toFixed(1)}%
                      </span>
                    </div>
                    <p className="text-sm text-primary-700">Confidence Level</p>
                  </div>

                  {/* All Probabilities */}
                  <div>
                    <h5 className="font-medium text-gray-900 mb-3">Class Probabilities</h5>
                    <div className="space-y-2">
                      {Object.entries(predictionResult.classProbabilities).map(([className, probability]) => (
                        <div key={className} className="flex items-center justify-between">
                          <span className="text-sm text-gray-700">{className}</span>
                          <div className="flex items-center space-x-2">
                            <div className="w-24 bg-gray-200 rounded-full h-2">
                              <div
                                className={`h-2 rounded-full ${
                                  className === predictionResult.predictedClass 
                                    ? 'bg-primary-600' 
                                    : 'bg-gray-400'
                                }`}
                                style={{ width: `${probability * 100}%` }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium text-gray-900 w-12">
                              {(probability * 100).toFixed(1)}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Metadata */}
                  {predictionResult.metadata && (
                    <div className="bg-gray-50 rounded-lg p-3">
                      <h6 className="text-sm font-medium text-gray-900 mb-2">Analysis Details</h6>
                      <div className="text-xs text-gray-600 space-y-1">
                        <p>Processed: {new Date(predictionResult.metadata.timestamp).toLocaleString()}</p>
                        <p>Image Size: {(predictionResult.metadata.imageSize / 1024 / 1024).toFixed(2)} MB</p>
                        <p>Format: {predictionResult.metadata.imageType}</p>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex space-x-2">
                    <button 
                      className="btn-secondary flex items-center space-x-2 text-sm"
                      onClick={() => toast.info('Heatmap visualization coming soon!')}
                    >
                      <Eye className="h-4 w-4" />
                      <span>View Heatmap</span>
                    </button>
                    <button 
                      className={`btn-secondary flex items-center space-x-2 text-sm ${!lastGeneratedReportId ? 'opacity-50 cursor-not-allowed' : ''}`}
                      onClick={handleDownloadAnalysis}
                      disabled={!lastGeneratedReportId}
                      title={!lastGeneratedReportId ? 'Generate a report first to download PDF' : 'Download PDF report with MRI image'}
                    >
                      <Download className="h-4 w-4" />
                      <span>Download PDF</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Brain className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Upload an image and select a patient to see AI predictions</p>
                </div>
              )}
            </div>
          </div>

          {/* Medical Assessment */}
          {predictionResult && (
            <div className="card">
              <div className="card-header">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                  <FileText className="h-5 w-5 mr-2" />
                  Medical Assessment
                </h3>
              </div>
              <div className="card-body space-y-4">
                {/* Symptoms */}
                <div>
                  <label className="form-label">Observed Symptoms</label>
                  <textarea
                    value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)}
                    rows="2"
                    className="form-input"
                    placeholder="Enter symptoms separated by commas..."
                  />
                </div>

                {/* Diagnosis */}
                <div>
                  <label className="form-label">
                    Clinical Diagnosis <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    rows="3"
                    className={`form-input ${!diagnosis.trim() && predictionResult ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                    placeholder="Enter your clinical diagnosis based on the AI analysis..."
                    required
                  />
                  {!diagnosis.trim() && predictionResult && (
                    <p className="text-red-500 text-xs mt-1">Clinical diagnosis is required for report generation</p>
                  )}
                </div>

                {/* Recommendations */}
                <div>
                  <label className="form-label">
                    Treatment Recommendations <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={recommendations}
                    onChange={(e) => setRecommendations(e.target.value)}
                    rows="3"
                    className={`form-input ${!recommendations.trim() && predictionResult ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                    placeholder="Enter treatment recommendations and next steps..."
                    required
                  />
                  {!recommendations.trim() && predictionResult && (
                    <p className="text-red-500 text-xs mt-1">Treatment recommendations are required for report generation</p>
                  )}
                </div>

                {/* Severity */}
                <div>
                  <label className="form-label">Severity Level</label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                    className="form-input"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                  <div className="mt-1">
                    <span className={`badge ${getSeverityColor(severity)}`}>
                      {severity.charAt(0).toUpperCase() + severity.slice(1)} Severity
                    </span>
                  </div>
                </div>

                {/* Follow-up */}
                <div>
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={followUpRequired}
                      onChange={(e) => setFollowUpRequired(e.target.checked)}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm font-medium text-gray-700">Follow-up required</span>
                  </label>
                  
                  {followUpRequired && (
                    <div className="mt-2">
                      <input
                        type="date"
                        value={followUpDate}
                        onChange={(e) => setFollowUpDate(e.target.value)}
                        className="form-input"
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                  )}
                </div>

                {/* Generate Report Button */}
                <button
                  onClick={handleGenerateReport}
                  disabled={isGeneratingReport || !predictionResult}
                  className="btn-primary w-full flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isGeneratingReport ? (
                    <>
                      <div className="loading-spinner"></div>
                      <span>Generating Report...</span>
                    </>
                  ) : (
                    <>
                      <FileText className="h-5 w-5" />
                      <span>Generate Patient Report</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Predictions */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold text-gray-900">Recent Predictions</h3>
        </div>
        <div className="card-body">
          <div className="space-y-3">
            {recentPredictions.length > 0 ? (
              recentPredictions.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{item.patient}</p>
                    <p className="text-xs text-gray-600">{item.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">{item.prediction}</p>
                    <p className="text-xs text-green-600">{item.confidence} confidence</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <Brain className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500 text-sm">No recent predictions</p>
                <p className="text-gray-400 text-xs">Complete an analysis to see recent predictions here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DiseasePrediction;
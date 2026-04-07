import React, { useState } from 'react';
import { FileText, Download, Eye, Calendar, User, Brain, Filter, Search, CheckCircle, AlertCircle, XCircle } from 'lucide-react';
import { usePatientReports, useDownloadReport } from '../../hooks/useApi';
import LoadingSpinner from '../../components/UI/LoadingSpinner';

const PatientReports = () => {
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReport, setSelectedReport] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);

  // Fetch reports from API
  const { data: reportsData, isLoading, error } = usePatientReports();
  const downloadMutation = useDownloadReport();

  if (isLoading) return <LoadingSpinner text="Loading medical reports..." />;
  if (error) return <div className="text-red-600 text-center py-8">Failed to load medical reports</div>;

  const reports = reportsData?.reports || [];

  const getReportIcon = () => {
    // All reports are disease prediction reports for now
    return <Brain className="h-5 w-5" />;
  };

  const getReportTypeColor = () => {
    // All reports are disease prediction reports for now
    return 'bg-purple-100 text-purple-800';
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

  const filteredReports = reports.filter(report => {
    const matchesFilter = selectedFilter === 'all' || selectedFilter === 'disease_prediction';
    const matchesSearch = report.diagnosis?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.doctor?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.prediction?.predictedClass?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleDownloadPDF = (report) => {
    downloadMutation.mutate(report._id);
  };

  const handleViewReport = (report) => {
    setSelectedReport(report);
    setShowReportModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Medical Reports</h1>
          <p className="text-gray-600 mt-1">View and download your medical reports and lab results</p>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-purple-500">
                <Brain className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">AI Reports</p>
                <p className="text-2xl font-bold text-gray-900">
                  {reports.length}
                </p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-green-500">
                <CheckCircle className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-900">
                  {reports.length}
                </p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-orange-500">
                <AlertCircle className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Follow-ups</p>
                <p className="text-2xl font-bold text-gray-900">
                  {reports.filter(r => r.followUpRequired).length}
                </p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-red-500">
                <XCircle className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Critical</p>
                <p className="text-2xl font-bold text-gray-900">
                  {reports.filter(r => r.severity === 'critical').length}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="card-body">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search reports..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            
            {/* Type Filter */}
            <select
              value={selectedFilter}
              onChange={(e) => setSelectedFilter(e.target.value)}
              className="form-input"
            >
              <option value="all">All Reports</option>
              <option value="disease_prediction">AI Disease Analysis</option>
            </select>
          </div>
        </div>
      </div>

      {/* Reports List */}
      <div className="space-y-4">
        {filteredReports.map((report) => (
          <div key={report._id} className="card hover:shadow-md transition-shadow">
            <div className="card-body">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4 flex-1">
                  <div className={`p-3 rounded-lg ${getReportTypeColor()}`}>
                    {getReportIcon()}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          AI Disease Analysis Report
                        </h3>
                        <p className="text-sm text-gray-600">
                          by Dr. {report.doctor?.name || 'Unknown'} • {report.doctor?.specialization || 'Specialist'}
                        </p>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <span className={`badge ${getReportTypeColor()}`}>
                          Disease Prediction
                        </span>
                        {report.severity && (
                          <span className={`badge ${getSeverityColor(report.severity)}`}>
                            {report.severity.charAt(0).toUpperCase() + report.severity.slice(1)}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div className="flex items-center text-sm text-gray-600">
                        <Calendar className="h-4 w-4 mr-2" />
                        {new Date(report.createdAt).toLocaleDateString()}
                      </div>
                      {report.followUpRequired && report.followUpDate && (
                        <div className="flex items-center text-sm text-orange-600">
                          <Calendar className="h-4 w-4 mr-2" />
                          Follow-up: {new Date(report.followUpDate).toLocaleDateString()}
                        </div>
                      )}
                    </div>

                    {/* Report Preview */}
                    <div className="bg-gray-50 rounded-lg p-3 mb-4">
                      <div>
                        <p className="text-sm font-medium text-gray-900 mb-1">AI Prediction:</p>
                        <p className="text-sm text-gray-700">
                          {report.prediction?.predictedClass || 'Unknown'} ({((report.prediction?.confidence || 0) * 100).toFixed(1)}% confidence)
                        </p>
                      </div>
                      
                      {report.diagnosis && (
                        <div className="mt-2">
                          <p className="text-sm font-medium text-gray-900 mb-1">Diagnosis:</p>
                          <p className="text-sm text-gray-700 line-clamp-2">
                            {report.diagnosis}
                          </p>
                        </div>
                      )}

                      {report.symptoms && report.symptoms.length > 0 && (
                        <div className="mt-2">
                          <p className="text-sm font-medium text-gray-900 mb-1">Symptoms:</p>
                          <p className="text-sm text-gray-700">
                            {report.symptoms.join(', ')}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col space-y-2 ml-4">
                  <button
                    onClick={() => handleViewReport(report)}
                    className="btn-primary flex items-center space-x-2 text-sm"
                  >
                    <Eye className="h-4 w-4" />
                    <span>View</span>
                  </button>
                  <button
                    onClick={() => handleDownloadPDF(report)}
                    className="btn-secondary flex items-center space-x-2 text-sm"
                  >
                    <Download className="h-4 w-4" />
                    <span>PDF</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredReports.length === 0 && (
        <div className="card">
          <div className="card-body text-center py-12">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">
              {reports.length === 0 ? 'No medical reports available yet' : 'No reports found matching your criteria'}
            </p>
            {reports.length === 0 && (
              <p className="text-sm text-gray-400">
                Medical reports will appear here after your appointments and consultations
              </p>
            )}
          </div>
        </div>
      )}

      {/* Report Detail Modal */}
      {showReportModal && selectedReport && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border max-w-4xl shadow-lg rounded-md bg-white">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">AI Disease Analysis Report</h3>
              <button
                onClick={() => setShowReportModal(false)}
                className="text-gray-500 hover:text-gray-700 text-xl"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-6">
              {/* Report Header */}
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Doctor</p>
                    <p className="text-gray-900">Dr. {selectedReport.doctor?.name || 'Unknown'}</p>
                    <p className="text-sm text-gray-600">{selectedReport.doctor?.specialization || 'Specialist'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Date</p>
                    <p className="text-gray-900">{new Date(selectedReport.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Severity</p>
                    <span className={`badge ${getSeverityColor(selectedReport.severity)}`}>
                      {selectedReport.severity?.charAt(0).toUpperCase() + selectedReport.severity?.slice(1)}
                    </span>
                  </div>
                  {selectedReport.followUpRequired && (
                    <div>
                      <p className="text-sm font-medium text-gray-700">Follow-up Required</p>
                      <p className="text-gray-900">
                        {selectedReport.followUpDate ? new Date(selectedReport.followUpDate).toLocaleDateString() : 'Yes'}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Report Content */}
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">AI Prediction Results</h4>
                  <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-lg font-semibold text-primary-900">
                        {selectedReport.prediction?.predictedClass || 'Unknown'}
                      </span>
                      <span className="text-xl font-bold text-primary-600">
                        {((selectedReport.prediction?.confidence || 0) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <p className="text-sm text-primary-700">Confidence Level</p>
                  </div>
                </div>
                
                {selectedReport.prediction?.classProbabilities && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Class Probabilities</h4>
                    <div className="space-y-2">
                      {Object.entries(selectedReport.prediction.classProbabilities).map(([className, probability]) => (
                        <div key={className} className="flex items-center justify-between">
                          <span className="text-sm text-gray-700">{className}</span>
                          <div className="flex items-center space-x-2">
                            <div className="w-32 bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-primary-600 h-2 rounded-full"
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
                )}

                {selectedReport.symptoms && selectedReport.symptoms.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Symptoms</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedReport.symptoms.map((symptom, index) => (
                        <span key={index} className="badge bg-blue-100 text-blue-800">
                          {symptom}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {selectedReport.diagnosis && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Clinical Diagnosis</h4>
                    <p className="text-gray-700 bg-gray-50 rounded-lg p-3">{selectedReport.diagnosis}</p>
                  </div>
                )}
                
                {selectedReport.recommendations && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Treatment Recommendations</h4>
                    <p className="text-gray-700 bg-gray-50 rounded-lg p-3">{selectedReport.recommendations}</p>
                  </div>
                )}

                {selectedReport.additionalNotes && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Additional Notes</h4>
                    <p className="text-gray-700 bg-gray-50 rounded-lg p-3">{selectedReport.additionalNotes}</p>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button
                  onClick={() => setShowReportModal(false)}
                  className="btn-secondary"
                >
                  Close
                </button>
                <button
                  onClick={() => handleDownloadPDF(selectedReport)}
                  className="btn-primary flex items-center space-x-2"
                >
                  <Download className="h-4 w-4" />
                  <span>Download PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientReports;
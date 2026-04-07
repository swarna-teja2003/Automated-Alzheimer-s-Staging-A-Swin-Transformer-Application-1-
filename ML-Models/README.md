# Alzheimer's Disease MRI Classification API

This directory contains the machine learning model and API server for Alzheimer's disease classification from MRI scans.

## 🧠 Model Information

- **Architecture**: Swin Transformer
- **Classes**: 4 (Non Demented, Very Mild Demented, Mild Demented, Moderate Demented)
- **Input**: 224x224 RGB MRI images
- **Framework**: PyTorch + timm

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd ML-Models
pip install -r requirements.txt
```

### 2. Start the API Server

```bash
# Option 1: Using the startup script
python start_api.py

# Option 2: Direct uvicorn command
uvicorn api_server:app --host 0.0.0.0 --port 8501 --reload
```

### 3. Verify API is Running

Open your browser and go to:
- **API Documentation**: http://localhost:8501/docs
- **Health Check**: http://localhost:8501/health
- **Model Info**: http://localhost:8501/model-info

## 📁 Files

- `api_server.py` - FastAPI server for ML predictions
- `app.py` - Original Streamlit application (for reference)
- `start_api.py` - Startup script with dependency checks
- `requirements.txt` - Python dependencies
- `best_alzheimer_swin_model.pth` - Pre-trained model weights (not in git)

## 🔧 API Endpoints

### POST /predict
Predict Alzheimer's stage from MRI image

**Request:**
```bash
curl -X POST "http://localhost:8501/predict" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@mri_scan.jpg"
```

**Response:**
```json
{
  "predicted_class": "Mild Demented",
  "confidence": 0.85,
  "class_probabilities": {
    "Non Demented": 0.05,
    "Very Mild Demented": 0.10,
    "Mild Demented": 0.85,
    "Moderate Demented": 0.00
  },
  "model_status": "active"
}
```

### GET /health
Check API health status

### GET /model-info
Get model information and capabilities

## 🔄 Integration with Healthcare System

The ML API integrates with the healthcare management system through:

1. **Backend Route**: `/api/ml/predict` in `Backend/routes/ml.js`
2. **Frontend Component**: `Frontend/src/pages/Doctor/DiseasePrediction.jsx`
3. **Environment Variable**: `ML_MODEL_URL=http://localhost:8501`

## ⚠️ Important Notes

### Model File
- The model file `best_alzheimer_swin_model.pth` is **not included in git** due to size (107MB)
- If the model file is missing, the API will run in **demo mode** with mock predictions
- This allows the system to work even without the actual trained model

### Demo Mode
When the model file is not available:
- API returns realistic mock predictions
- All endpoints remain functional
- Frontend shows "Demo Mode" indicator
- Perfect for development and testing

### Production Deployment
For production use:
1. Obtain the trained model file
2. Place it in the `ML-Models/` directory
3. Restart the API server
4. Verify model loads successfully

## 🐛 Troubleshooting

### API Won't Start
```bash
# Check Python version (3.8+ required)
python --version

# Install dependencies
pip install -r requirements.txt

# Check port availability
netstat -an | findstr :8501
```

### Model Loading Issues
```bash
# Check if model file exists
ls -la best_alzheimer_swin_model.pth

# Check file permissions
chmod 644 best_alzheimer_swin_model.pth
```

### CORS Issues
The API is configured to allow requests from:
- http://localhost:3000
- http://localhost:5173
- http://localhost:5000

## 📊 Performance

- **Inference Time**: ~200ms per image (CPU)
- **Memory Usage**: ~2GB (with model loaded)
- **Supported Formats**: JPG, PNG, GIF
- **Max File Size**: 10MB per image

## 🔮 Future Enhancements

- [ ] GradCAM heatmap visualization
- [ ] Batch prediction support
- [ ] Model versioning
- [ ] Performance metrics logging
- [ ] GPU acceleration support
- [ ] Docker containerization
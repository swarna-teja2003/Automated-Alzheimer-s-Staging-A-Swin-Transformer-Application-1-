"""
FastAPI server for Alzheimer's Disease MRI Classification
This replaces the Streamlit app with a proper API service
"""

import os
import io
import base64
import numpy as np
from typing import Dict, Any
from PIL import Image
import torch
import torch.nn as nn
from torchvision import transforms
import timm
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn

# --- MODEL CLASS DEFINITION ---
class SwinTransformerAlzheimer(nn.Module):
    """Swin Transformer for Alzheimer's Classification"""
    def __init__(self, num_classes=4, model_name='swin_tiny_patch4_window7_224', pretrained=True):
        super(SwinTransformerAlzheimer, self).__init__()
        self.backbone = timm.create_model(model_name, pretrained=pretrained, num_classes=0)
        num_features = self.backbone.num_features
        self.classifier = nn.Sequential(
            nn.AdaptiveAvgPool1d(1),
            nn.Flatten(),
            nn.Dropout(0.3),
            nn.Linear(num_features, 512),
            nn.ReLU(inplace=True),
            nn.Dropout(0.2),
            nn.Linear(512, 256),
            nn.ReLU(inplace=True),
            nn.Dropout(0.1),
            nn.Linear(256, num_classes)
        )

    def forward(self, x):
        features = self.backbone(x)
        output = self.classifier(features.unsqueeze(-1))
        return output

# --- CONSTANTS ---
MODEL_PATH = 'best_alzheimer_swin_model.pth'
CLASS_NAMES = {
    0: 'Non Demented',
    1: 'Very Mild Demented',
    2: 'Mild Demented',
    3: 'Moderate Demented'
}
DEVICE = torch.device('cuda' if torch.cuda.is_available() else 'cpu')

# --- FASTAPI APP SETUP ---
app = FastAPI(
    title="Alzheimer's MRI Classification API",
    description="AI-powered Alzheimer's disease classification from MRI scans",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "http://localhost:5000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- GLOBAL MODEL VARIABLE ---
model = None

def load_model():
    """Load the pre-trained model"""
    global model
    try:
        model = SwinTransformerAlzheimer(num_classes=len(CLASS_NAMES), pretrained=False)
        
        if os.path.exists(MODEL_PATH):
            model.load_state_dict(torch.load(MODEL_PATH, map_location=DEVICE))
            print(f"✅ Model loaded successfully from {MODEL_PATH}")
        else:
            print(f"⚠️  Model file not found at {MODEL_PATH}. Using untrained model for demo.")
            
        model.to(DEVICE)
        model.eval()
        return True
    except Exception as e:
        print(f"❌ Error loading model: {e}")
        return False

def transform_image(image: Image.Image):
    """Apply preprocessing transforms to the image"""
    transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])
    return transform(image).unsqueeze(0)

def predict_image(image_tensor):
    """Make prediction on image tensor"""
    global model
    if model is None:
        raise HTTPException(status_code=500, detail="Model not loaded")
    
    with torch.no_grad():
        image_tensor = image_tensor.to(DEVICE)
        outputs = model(image_tensor)
        probabilities = torch.softmax(outputs, dim=1)[0]
        confidence, predicted_idx = torch.max(probabilities, 0)
    
    return predicted_idx.item(), confidence.item(), probabilities.cpu().numpy()

# --- API ENDPOINTS ---

@app.on_event("startup")
async def startup_event():
    """Load model on startup"""
    success = load_model()
    if not success:
        print("⚠️  Warning: Model loading failed. API will use mock predictions.")

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Alzheimer's MRI Classification API",
        "version": "1.0.0",
        "status": "running",
        "model_loaded": model is not None,
        "device": str(DEVICE)
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "model_loaded": model is not None,
        "device": str(DEVICE),
        "classes": list(CLASS_NAMES.values())
    }

@app.get("/model-info")
async def get_model_info():
    """Get model information"""
    return {
        "name": "Swin Transformer Alzheimer Classification",
        "version": "1.0.0",
        "classes": list(CLASS_NAMES.values()),
        "description": "AI model for Alzheimer's disease classification from MRI scans",
        "architecture": "Swin Transformer",
        "input_size": "224x224",
        "device": str(DEVICE),
        "model_loaded": model is not None
    }

@app.post("/predict")
async def predict_alzheimer(file: UploadFile = File(...)):
    """
    Predict Alzheimer's stage from MRI image
    """
    try:
        # Validate file type
        if not file.content_type.startswith('image/'):
            raise HTTPException(status_code=400, detail="File must be an image")
        
        # Read and process image
        image_data = await file.read()
        image = Image.open(io.BytesIO(image_data)).convert('RGB')
        
        # If model is not loaded, return mock prediction
        if model is None:
            print("⚠️  Model not available, returning mock prediction")
            return {
                "predicted_class": "Mild Demented",
                "confidence": 0.85,
                "class_probabilities": {
                    "Non Demented": 0.05,
                    "Very Mild Demented": 0.10,
                    "Mild Demented": 0.85,
                    "Moderate Demented": 0.00
                },
                "model_status": "mock_prediction",
                "message": "Using mock prediction - model file not available"
            }
        
        # Transform image and make prediction
        image_tensor = transform_image(image)
        predicted_idx, confidence, probabilities = predict_image(image_tensor)
        
        # Prepare response
        predicted_class = CLASS_NAMES[predicted_idx]
        class_probabilities = {
            CLASS_NAMES[i]: float(prob) for i, prob in enumerate(probabilities)
        }
        
        return {
            "predicted_class": predicted_class,
            "confidence": float(confidence),
            "class_probabilities": class_probabilities,
            "model_status": "active",
            "image_processed": True
        }
        
    except Exception as e:
        print(f"❌ Prediction error: {e}")
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")

@app.post("/batch-predict")
async def batch_predict(files: list[UploadFile] = File(...)):
    """
    Predict multiple images at once
    """
    if len(files) > 10:
        raise HTTPException(status_code=400, detail="Maximum 10 files allowed")
    
    results = []
    for file in files:
        try:
            # Process each file
            image_data = await file.read()
            image = Image.open(io.BytesIO(image_data)).convert('RGB')
            
            if model is None:
                result = {
                    "filename": file.filename,
                    "predicted_class": "Mild Demented",
                    "confidence": 0.85,
                    "status": "mock_prediction"
                }
            else:
                image_tensor = transform_image(image)
                predicted_idx, confidence, probabilities = predict_image(image_tensor)
                result = {
                    "filename": file.filename,
                    "predicted_class": CLASS_NAMES[predicted_idx],
                    "confidence": float(confidence),
                    "status": "success"
                }
            
            results.append(result)
            
        except Exception as e:
            results.append({
                "filename": file.filename,
                "error": str(e),
                "status": "failed"
            })
    
    return {"results": results}

if __name__ == "__main__":
    print("🚀 Starting Alzheimer's MRI Classification API...")
    print(f"📱 Device: {DEVICE}")
    print(f"📁 Model path: {MODEL_PATH}")
    print(f"🔍 Model exists: {os.path.exists(MODEL_PATH)}")
    
    try:
        uvicorn.run(
            app, 
            host="127.0.0.1",  # Changed from 0.0.0.0 to 127.0.0.1 for better Windows compatibility
            port=8501,
            reload=False,  # Disabled reload to prevent shutdowns
            log_level="info"
        )
    except KeyboardInterrupt:
        print("\n👋 ML API Server stopped by user")
    except Exception as e:
        print(f"❌ Error starting ML API: {e}")
        input("Press Enter to exit...")
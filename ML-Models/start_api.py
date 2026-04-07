"""
Startup script for the ML API server
"""
import os
import sys
import subprocess

def check_requirements():
    """Check if required packages are installed"""
    try:
        import fastapi
        import uvicorn
        import torch
        import torchvision
        import timm
        import PIL
        print("✅ All required packages are installed")
        return True
    except ImportError as e:
        print(f"❌ Missing package: {e}")
        print("📦 Please install requirements: pip install -r requirements.txt")
        return False

def check_model_file():
    """Check if model file exists"""
    model_path = "best_alzheimer_swin_model.pth"
    if os.path.exists(model_path):
        print(f"✅ Model file found: {model_path}")
        return True
    else:
        print(f"⚠️  Model file not found: {model_path}")
        print("🔄 API will run with mock predictions")
        return False

def start_server():
    """Start the FastAPI server"""
    print("🚀 Starting Alzheimer's MRI Classification API...")
    
    # Check requirements
    if not check_requirements():
        return
    
    # Check model file
    check_model_file()
    
    # Start the server
    try:
        import uvicorn
        uvicorn.run(
            "api_server:app",
            host="0.0.0.0",
            port=8501,
            reload=True,
            log_level="info"
        )
    except KeyboardInterrupt:
        print("\n👋 Server stopped by user")
    except Exception as e:
        print(f"❌ Error starting server: {e}")

if __name__ == "__main__":
    start_server()
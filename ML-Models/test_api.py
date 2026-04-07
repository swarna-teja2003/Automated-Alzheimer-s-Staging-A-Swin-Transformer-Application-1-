"""
Test script for the ML API
"""
import requests
import json
from PIL import Image
import io
import numpy as np

def create_test_image():
    """Create a simple test image"""
    # Create a 224x224 RGB image with random noise
    img_array = np.random.randint(0, 255, (224, 224, 3), dtype=np.uint8)
    img = Image.fromarray(img_array)
    
    # Save to bytes
    img_bytes = io.BytesIO()
    img.save(img_bytes, format='PNG')
    img_bytes.seek(0)
    
    return img_bytes

def test_health_endpoint():
    """Test the health endpoint"""
    try:
        response = requests.get("http://localhost:8501/health")
        print("🏥 Health Check:")
        print(f"   Status: {response.status_code}")
        print(f"   Response: {response.json()}")
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Health check failed: {e}")
        return False

def test_model_info_endpoint():
    """Test the model info endpoint"""
    try:
        response = requests.get("http://localhost:8501/model-info")
        print("\n📊 Model Info:")
        print(f"   Status: {response.status_code}")
        data = response.json()
        print(f"   Model: {data.get('name', 'Unknown')}")
        print(f"   Classes: {len(data.get('classes', []))}")
        print(f"   Device: {data.get('device', 'Unknown')}")
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Model info failed: {e}")
        return False

def test_prediction_endpoint():
    """Test the prediction endpoint"""
    try:
        # Create test image
        test_img = create_test_image()
        
        # Make prediction request
        files = {'file': ('test_image.png', test_img, 'image/png')}
        response = requests.post("http://localhost:8501/predict", files=files)
        
        print("\n🧠 Prediction Test:")
        print(f"   Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"   Predicted Class: {data.get('predicted_class', 'Unknown')}")
            print(f"   Confidence: {data.get('confidence', 0):.2%}")
            print(f"   Model Status: {data.get('model_status', 'Unknown')}")
            
            # Show probabilities
            probs = data.get('class_probabilities', {})
            print("   Class Probabilities:")
            for class_name, prob in probs.items():
                print(f"     {class_name}: {prob:.2%}")
                
            return True
        else:
            print(f"   Error: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Prediction test failed: {e}")
        return False

def main():
    """Run all tests"""
    print("🧪 Testing ML API Server...")
    print("=" * 50)
    
    # Test all endpoints
    health_ok = test_health_endpoint()
    info_ok = test_model_info_endpoint()
    predict_ok = test_prediction_endpoint()
    
    print("\n" + "=" * 50)
    print("📋 Test Results:")
    print(f"   Health Endpoint: {'✅ PASS' if health_ok else '❌ FAIL'}")
    print(f"   Model Info: {'✅ PASS' if info_ok else '❌ FAIL'}")
    print(f"   Prediction: {'✅ PASS' if predict_ok else '❌ FAIL'}")
    
    if all([health_ok, info_ok, predict_ok]):
        print("\n🎉 All tests passed! ML API is working correctly.")
    else:
        print("\n⚠️  Some tests failed. Check the API server.")
        print("\nTroubleshooting:")
        print("1. Make sure the API server is running: python start_api.py")
        print("2. Check if port 8501 is available")
        print("3. Verify all dependencies are installed: pip install -r requirements.txt")

if __name__ == "__main__":
    main()
"""
Quick test script to verify the complete system is working.
Tests both classifier and generator endpoints.
"""

import requests
import json
from pathlib import Path

BASE_URL = "http://localhost:5000"

def test_health():
    """Test health endpoint."""
    print("Testing health endpoint...")
    response = requests.get(f"{BASE_URL}/api/health")
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
    print()
    return response.status_code == 200

def test_classifier():
    """Test classifier endpoint with a sample blueprint."""
    print("Testing classifier endpoint...")
    
    # Use a sample blueprint image (0_11.jpg is grayscale)
    image_path = Path("datasets/images/0_11.jpg")
    
    if not image_path.exists():
        print(f"Error: Sample image not found at {image_path}")
        return False
    
    with open(image_path, 'rb') as f:
        files = {'image': f}
        response = requests.post(f"{BASE_URL}/api/classify", files=files)
    
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"Predictions: {json.dumps(data['predictions'], indent=2)}")
        print(f"Processing time: {data['processing_time']}s")
        print(f"Validation confidence: {data['validation_confidence']}")
    else:
        print(f"Error: {response.json()}")
    print()
    return response.status_code == 200

def test_generator():
    """Test generator endpoint."""
    print("Testing generator endpoint...")
    
    params = {
        "SquareFeet": 2000,
        "Beds": 3,
        "Baths": 2.5,
        "Garages": 2
    }
    
    response = requests.post(
        f"{BASE_URL}/api/generate",
        json=params,
        headers={'Content-Type': 'application/json'}
    )
    
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"Parameters: {json.dumps(data['parameters'], indent=2)}")
        print(f"Image data length: {len(data['image'])} characters")
        print("✅ Image generated successfully!")
    else:
        print(f"Error: {response.json()}")
    print()
    return response.status_code == 200

def main():
    """Run all tests."""
    print("=" * 60)
    print("BLUEPRINT AI SYSTEM - INTEGRATION TEST")
    print("=" * 60)
    print()
    
    results = {
        "Health Check": test_health(),
        "Classifier": test_classifier(),
        "Generator": test_generator()
    }
    
    print("=" * 60)
    print("TEST RESULTS")
    print("=" * 60)
    for test_name, passed in results.items():
        status = "✅ PASSED" if passed else "❌ FAILED"
        print(f"{test_name}: {status}")
    
    all_passed = all(results.values())
    print()
    if all_passed:
        print("🎉 ALL TESTS PASSED! System is fully operational.")
    else:
        print("⚠️ Some tests failed. Check the output above.")
    
    return all_passed

if __name__ == "__main__":
    try:
        success = main()
        exit(0 if success else 1)
    except Exception as e:
        print(f"❌ Test failed with error: {e}")
        import traceback
        traceback.print_exc()
        exit(1)

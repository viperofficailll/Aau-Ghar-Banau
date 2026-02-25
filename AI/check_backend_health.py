"""
Quick script to check AI backend health status
"""
import requests
import json

try:
    response = requests.get('http://localhost:5000/api/health', timeout=5)
    print("AI Backend Health Check")
    print("=" * 60)
    print(f"Status Code: {response.status_code}")
    print()
    print("Response:")
    print(json.dumps(response.json(), indent=2))
    print()
    print("=" * 60)
    
    data = response.json()
    if data.get('recommender') == 'ready':
        print("✓ Recommender is READY!")
    else:
        print("✗ Recommender is NOT ready")
        print("  Status:", data.get('recommender', 'unknown'))
        
except requests.exceptions.ConnectionError:
    print("ERROR: Cannot connect to AI backend at http://localhost:5000")
    print("Make sure the server is running with: python app.py")
except Exception as e:
    print(f"ERROR: {e}")

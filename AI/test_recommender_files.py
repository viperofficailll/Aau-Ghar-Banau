"""
Quick test to verify recommender model files can be loaded.
Run this from the AI directory.
"""
import os
import sys

print("Testing Recommender Model Files")
print("=" * 60)

# Check if files exist
files_to_check = {
    'Model': 'checkpoints/house_model.pkl',
    'Scaler': 'checkpoints/scaler.pkl',
    'Weights': 'checkpoints/weights.pkl',
    'Dataset': 'datasets/houses_cleaned.csv'
}

all_exist = True
for name, path in files_to_check.items():
    exists = os.path.exists(path)
    status = "✓" if exists else "✗"
    print(f"{status} {name}: {path}")
    if not exists:
        all_exist = False

print()

if not all_exist:
    print("ERROR: Some files are missing!")
    sys.exit(1)

print("All files exist! Now testing if they can be loaded...")
print()

try:
    import joblib
    import pandas as pd
    
    print("Loading model files...")
    model = joblib.load('checkpoints/house_model.pkl')
    print("✓ Model loaded")
    
    scaler = joblib.load('checkpoints/scaler.pkl')
    print("✓ Scaler loaded")
    
    weights = joblib.load('checkpoints/weights.pkl')
    print("✓ Weights loaded")
    
    df = pd.read_csv('datasets/houses_cleaned.csv')
    print(f"✓ Dataset loaded ({len(df)} records)")
    
    print()
    print("=" * 60)
    print("SUCCESS! All recommender files are valid and loadable.")
    print("=" * 60)
    print()
    print("You can now start the AI backend:")
    print("  cd backend")
    print("  python app.py")
    
except Exception as e:
    print()
    print("=" * 60)
    print(f"ERROR: Failed to load files: {e}")
    print("=" * 60)
    import traceback
    traceback.print_exc()
    sys.exit(1)

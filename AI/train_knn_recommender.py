"""
Train KNN recommender model for blueprint recommendations.
This script creates a better-tuned model that balances all features appropriately.
"""
import pandas as pd
import joblib
import numpy as np
from sklearn.preprocessing import StandardScaler
from sklearn.neighbors import NearestNeighbors

def train_knn_model():
    """Train and save KNN recommender model."""
    
    # Load data
    print("Loading dataset...")
    df = pd.read_csv("model/houses.csv")
    
    # Deduplication
    initial_count = len(df)
    df = df.drop_duplicates(subset=["SquareFeet", "Beds", "Baths", "Garages"])
    df = df.drop_duplicates(subset=["ImagePath"])
    print(f"Removed {initial_count - len(df)} duplicate records.")
    print(f"Training on {len(df)} unique blueprints.")
    
    # Save cleaned data
    df.to_csv("datasets/houses_cleaned.csv", index=False)
    print("Saved cleaned dataset to datasets/houses_cleaned.csv")
    
    # Prepare features
    features = df[["SquareFeet", "Beds", "Baths", "Garages"]].values
    
    # Use StandardScaler instead of MinMaxScaler for better distance metrics
    scaler = StandardScaler()
    scaled_features = scaler.fit_transform(features)
    
    # Feature weights - more balanced approach
    # SquareFeet is most important (primary search criteria)
    # Beds and Baths are secondary (must be close)
    # Garages is least important (nice to have)
    weights = np.array([2.5, 2.0, 1.5, 1.0])
    
    print(f"\nFeature weights:")
    print(f"  SquareFeet: {weights[0]}")
    print(f"  Beds: {weights[1]}")
    print(f"  Baths: {weights[2]}")
    print(f"  Garages: {weights[3]}")
    
    # Apply weights
    weighted_features = scaled_features * weights
    
    # Train KNN model with more neighbors for better recommendations
    n_neighbors = min(10, len(df))
    model = NearestNeighbors(n_neighbors=n_neighbors, metric='euclidean', algorithm='auto')
    model.fit(weighted_features)
    
    # Save model artifacts
    joblib.dump(model, 'checkpoints/house_model.pkl')
    joblib.dump(scaler, 'checkpoints/scaler.pkl')
    joblib.dump(weights, 'checkpoints/weights.pkl')
    
    print(f"\nModel saved successfully!")
    print(f"  Model: checkpoints/house_model.pkl")
    print(f"  Scaler: checkpoints/scaler.pkl")
    print(f"  Weights: checkpoints/weights.pkl")
    
    # Test the model with a sample query
    print("\n" + "="*60)
    print("Testing model with sample query:")
    print("="*60)
    
    test_input = np.array([[2000, 3, 2.5, 2]])
    print(f"\nQuery: {test_input[0][0]:.0f} sqft, {test_input[0][1]:.0f} beds, {test_input[0][2]} baths, {test_input[0][3]:.0f} garages")
    
    test_scaled = scaler.transform(test_input)
    test_weighted = test_scaled * weights
    
    distances, indices = model.kneighbors(test_weighted, n_neighbors=6)
    
    print(f"\nTop 6 recommendations:")
    for i, idx in enumerate(indices[0]):
        house = df.iloc[idx]
        match_score = max(0, 100 - (distances[0][i] * 10))
        print(f"{i+1}. {house['SquareFeet']:.0f} sqft, {house['Beds']:.0f} beds, {house['Baths']} baths, {house['Garages']:.0f} garages - Match: {match_score:.1f}%")

if __name__ == "__main__":
    train_knn_model()

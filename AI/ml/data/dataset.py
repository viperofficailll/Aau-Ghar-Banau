import os
import pandas as pd
import numpy as np
from PIL import Image
import torch
from torch.utils.data import Dataset
from torchvision import transforms


class BlueprintDataset(Dataset):
    """Dataset loader for house blueprint images with parameters."""
    
    def __init__(self, csv_path, image_dir, transform=None):
        """
        Initialize the dataset.
        
        Args:
            csv_path: Path to CSV file with columns: image_path, SquareFeet, Beds, Baths, Garages
            image_dir: Directory containing the images
            transform: Optional torchvision transforms
        """
        self.image_dir = image_dir
        self.transform = transform or transforms.Compose([
            transforms.Resize((512, 512)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.5, 0.5, 0.5], std=[0.5, 0.5, 0.5])
        ])
        
        # Load CSV
        try:
            self.data = pd.read_csv(csv_path)
        except Exception as e:
            raise ValueError(f"Failed to load CSV from {csv_path}: {e}")
        
        # Validate required columns
        required_cols = ['image_path', 'SquareFeet', 'Beds', 'Baths', 'Garages']
        missing_cols = [col for col in required_cols if col not in self.data.columns]
        if missing_cols:
            raise ValueError(f"CSV missing required columns: {missing_cols}")
        
        # Remove rows with missing values
        initial_len = len(self.data)
        self.data = self.data.dropna()
        if len(self.data) < initial_len:
            print(f"Warning: Removed {initial_len - len(self.data)} rows with missing values")
        
        # Validate image paths
        self._validate_images()
        
        # Calculate and store normalization statistics
        self._calculate_normalization_stats()
    
    def _validate_images(self):
        """Validate that all images exist and are in correct format."""
        valid_indices = []
        
        for idx, row in self.data.iterrows():
            # Handle both relative paths and filenames
            image_file = row['image_path']
            # If image_path contains 'images/', extract just the filename
            if 'images/' in image_file:
                image_file = os.path.basename(image_file)
            
            img_path = os.path.join(self.image_dir, image_file)
            
            if not os.path.exists(img_path):
                print(f"Warning: Image not found: {img_path}")
                continue
            
            try:
                img = Image.open(img_path)
                if img.mode != 'RGB':
                    print(f"Warning: Image not RGB: {img_path}")
                    continue
                valid_indices.append(idx)
            except Exception as e:
                print(f"Warning: Failed to load image {img_path}: {e}")
                continue
        
        # Keep only valid rows
        initial_len = len(self.data)
        self.data = self.data.loc[valid_indices].reset_index(drop=True)
        
        if len(self.data) == 0:
            raise ValueError("No valid images found in dataset")
        
        if len(self.data) < initial_len:
            print(f"Warning: Removed {initial_len - len(self.data)} invalid images")
    
    def _calculate_normalization_stats(self):
        """Calculate normalization statistics for parameters."""
        # Z-score normalization for SquareFeet
        self.sqft_mean = self.data['SquareFeet'].mean()
        self.sqft_std = self.data['SquareFeet'].std()
        
        # Min-max normalization for Beds, Baths, Garages
        self.beds_min = self.data['Beds'].min()
        self.beds_max = self.data['Beds'].max()
        
        self.baths_min = self.data['Baths'].min()
        self.baths_max = self.data['Baths'].max()
        
        self.garages_min = self.data['Garages'].min()
        self.garages_max = self.data['Garages'].max()
        
        print(f"Normalization stats calculated:")
        print(f"  SquareFeet: mean={self.sqft_mean:.2f}, std={self.sqft_std:.2f}")
        print(f"  Beds: min={self.beds_min}, max={self.beds_max}")
        print(f"  Baths: min={self.baths_min}, max={self.baths_max}")
        print(f"  Garages: min={self.garages_min}, max={self.garages_max}")
    
    def get_normalization_stats(self):
        """Return normalization statistics as a dictionary."""
        return {
            'sqft_mean': self.sqft_mean,
            'sqft_std': self.sqft_std,
            'beds_min': self.beds_min,
            'beds_max': self.beds_max,
            'baths_min': self.baths_min,
            'baths_max': self.baths_max,
            'garages_min': self.garages_min,
            'garages_max': self.garages_max
        }
    
    def normalize_parameters(self, sqft, beds, baths, garages):
        """Normalize parameters using stored statistics."""
        sqft_norm = (sqft - self.sqft_mean) / self.sqft_std
        beds_norm = (beds - self.beds_min) / (self.beds_max - self.beds_min)
        baths_norm = (baths - self.baths_min) / (self.baths_max - self.baths_min)
        garages_norm = (garages - self.garages_min) / (self.garages_max - self.garages_min)
        
        return np.array([sqft_norm, beds_norm, baths_norm, garages_norm], dtype=np.float32)
    
    def __len__(self):
        """Return the size of the dataset."""
        return len(self.data)
    
    def __getitem__(self, idx):
        """
        Load and return a sample from the dataset.
        
        Returns:
            tuple: (image_tensor, parameters_tensor)
        """
        row = self.data.iloc[idx]
        
        # Load image - handle both relative paths and filenames
        image_file = row['image_path']
        # If image_path contains 'images/', extract just the filename
        if 'images/' in image_file:
            image_file = os.path.basename(image_file)
        
        img_path = os.path.join(self.image_dir, image_file)
        image = Image.open(img_path).convert('RGB')
        
        # Apply transforms
        image = self.transform(image)
        
        # Normalize parameters
        params = self.normalize_parameters(
            row['SquareFeet'],
            row['Beds'],
            row['Baths'],
            row['Garages']
        )
        params = torch.from_numpy(params)
        
        return image, params

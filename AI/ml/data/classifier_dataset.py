import os
import pandas as pd
import numpy as np
from PIL import Image
import torch
from torch.utils.data import Dataset
from torchvision import transforms


class BlueprintClassifierDataset(Dataset):
    """Dataset for blueprint classification task."""
    
    def __init__(self, csv_path, image_dir, transform=None, image_size=224):
        """
        Initialize the dataset.
        
        Args:
            csv_path: Path to CSV file
            image_dir: Directory containing images
            transform: Optional transforms
            image_size: Size to resize images (default: 224 for ResNet)
        """
        self.image_dir = image_dir
        self.image_size = image_size
        
        # Default transform for classification
        self.transform = transform or transforms.Compose([
            transforms.Resize((image_size, image_size)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], 
                               std=[0.229, 0.224, 0.225])  # ImageNet stats
        ])
        
        # Load CSV
        self.data = pd.read_csv(csv_path)
        
        # Validate columns
        required_cols = ['image_path', 'SquareFeet', 'Beds', 'Baths', 'Garages']
        missing_cols = [col for col in required_cols if col not in self.data.columns]
        if missing_cols:
            raise ValueError(f"CSV missing required columns: {missing_cols}")
        
        # Remove rows with missing values
        self.data = self.data.dropna()
        
        # Validate images
        self._validate_images()
        
        # Calculate normalization statistics for targets
        self._calculate_target_stats()
        
        print(f"Dataset loaded: {len(self.data)} samples")
    
    def _validate_images(self):
        """Validate that images exist."""
        valid_indices = []
        
        for idx, row in self.data.iterrows():
            image_file = row['image_path']
            if 'images/' in image_file:
                image_file = os.path.basename(image_file)
            
            img_path = os.path.join(self.image_dir, image_file)
            
            if os.path.exists(img_path):
                valid_indices.append(idx)
        
        initial_len = len(self.data)
        self.data = self.data.loc[valid_indices].reset_index(drop=True)
        
        if len(self.data) == 0:
            raise ValueError("No valid images found")
        
        if len(self.data) < initial_len:
            print(f"Warning: Removed {initial_len - len(self.data)} invalid images")
    
    def _calculate_target_stats(self):
        """Calculate mean and std for target normalization."""
        self.sqft_mean = self.data['SquareFeet'].mean()
        self.sqft_std = self.data['SquareFeet'].std()
        
        self.beds_mean = self.data['Beds'].mean()
        self.beds_std = self.data['Beds'].std()
        
        self.baths_mean = self.data['Baths'].mean()
        self.baths_std = self.data['Baths'].std()
        
        self.garages_mean = self.data['Garages'].mean()
        self.garages_std = self.data['Garages'].std()
        
        print(f"Target statistics:")
        print(f"  SquareFeet: mean={self.sqft_mean:.2f}, std={self.sqft_std:.2f}")
        print(f"  Beds: mean={self.beds_mean:.2f}, std={self.beds_std:.2f}")
        print(f"  Baths: mean={self.baths_mean:.2f}, std={self.baths_std:.2f}")
        print(f"  Garages: mean={self.garages_mean:.2f}, std={self.garages_std:.2f}")
    
    def get_target_stats(self):
        """Return target statistics for denormalization."""
        return {
            'sqft_mean': self.sqft_mean,
            'sqft_std': self.sqft_std,
            'beds_mean': self.beds_mean,
            'beds_std': self.beds_std,
            'baths_mean': self.baths_mean,
            'baths_std': self.baths_std,
            'garages_mean': self.garages_mean,
            'garages_std': self.garages_std
        }
    
    def normalize_targets(self, sqft, beds, baths, garages):
        """Normalize target values."""
        sqft_norm = (sqft - self.sqft_mean) / self.sqft_std
        beds_norm = (beds - self.beds_mean) / self.beds_std
        baths_norm = (baths - self.baths_mean) / self.baths_std
        garages_norm = (garages - self.garages_mean) / self.garages_std
        
        return np.array([sqft_norm, beds_norm, baths_norm, garages_norm], dtype=np.float32)
    
    def denormalize_targets(self, normalized):
        """Denormalize predictions back to original scale."""
        sqft = normalized[0] * self.sqft_std + self.sqft_mean
        beds = normalized[1] * self.beds_std + self.beds_mean
        baths = normalized[2] * self.baths_std + self.baths_mean
        garages = normalized[3] * self.garages_std + self.garages_mean
        
        return np.array([sqft, beds, baths, garages])
    
    def __len__(self):
        """Return dataset size."""
        return len(self.data)
    
    def __getitem__(self, idx):
        """
        Get a sample.
        
        Returns:
            tuple: (image_tensor, targets_tensor)
        """
        row = self.data.iloc[idx]
        
        # Load image
        image_file = row['image_path']
        if 'images/' in image_file:
            image_file = os.path.basename(image_file)
        
        img_path = os.path.join(self.image_dir, image_file)
        image = Image.open(img_path).convert('RGB')
        
        # Apply transforms
        image = self.transform(image)
        
        # Get normalized targets
        targets = self.normalize_targets(
            row['SquareFeet'],
            row['Beds'],
            row['Baths'],
            row['Garages']
        )
        targets = torch.from_numpy(targets)
        
        return image, targets

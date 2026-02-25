import torch
import torch.nn as nn
from torchvision import models


class BlueprintClassifier(nn.Module):
    """
    CNN-based classifier for predicting house features from blueprints.
    Uses pre-trained ResNet50 as backbone.
    """
    
    def __init__(self, num_outputs=4, pretrained=True):
        """
        Initialize the classifier.
        
        Args:
            num_outputs: Number of output features (default: 4 for SquareFeet, Beds, Baths, Garages)
            pretrained: Whether to use pre-trained ImageNet weights
        """
        super(BlueprintClassifier, self).__init__()
        
        # Load pre-trained ResNet50
        self.backbone = models.resnet50(pretrained=pretrained)
        
        # Get number of features from ResNet50
        num_features = self.backbone.fc.in_features
        
        # Replace final fully connected layer
        self.backbone.fc = nn.Identity()
        
        # Custom regression head for house features
        self.regressor = nn.Sequential(
            nn.Linear(num_features, 512),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(512, 256),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(256, num_outputs)
        )
    
    def forward(self, x):
        """
        Forward pass.
        
        Args:
            x: Input images of shape (batch_size, 3, H, W)
        
        Returns:
            Predictions of shape (batch_size, 4) for [SquareFeet, Beds, Baths, Garages]
        """
        # Extract features using ResNet50
        features = self.backbone(x)
        
        # Predict house features
        predictions = self.regressor(features)
        
        return predictions


class BlueprintClassifierEfficientNet(nn.Module):
    """
    Alternative classifier using EfficientNet-B0 (lighter and faster).
    """
    
    def __init__(self, num_outputs=4, pretrained=True):
        """
        Initialize the classifier.
        
        Args:
            num_outputs: Number of output features
            pretrained: Whether to use pre-trained weights
        """
        super(BlueprintClassifierEfficientNet, self).__init__()
        
        # Load pre-trained EfficientNet-B0
        self.backbone = models.efficientnet_b0(pretrained=pretrained)
        
        # Get number of features
        num_features = self.backbone.classifier[1].in_features
        
        # Replace classifier
        self.backbone.classifier = nn.Sequential(
            nn.Dropout(0.3),
            nn.Linear(num_features, 512),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(512, num_outputs)
        )
    
    def forward(self, x):
        """Forward pass."""
        return self.backbone(x)

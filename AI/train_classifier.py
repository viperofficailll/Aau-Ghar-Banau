#!/usr/bin/env python3
"""
Training script for blueprint classifier.
"""

import argparse
import logging
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader, random_split
import numpy as np

from ml.models.classifier import BlueprintClassifier, BlueprintClassifierEfficientNet
from ml.data.classifier_dataset import BlueprintClassifierDataset

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


def parse_args():
    """Parse command-line arguments."""
    parser = argparse.ArgumentParser(description='Train blueprint classifier')
    
    parser.add_argument('--csv', type=str, default='datasets/blueprints.csv',
                       help='Path to dataset CSV')
    parser.add_argument('--image-dir', type=str, default='datasets/images',
                       help='Directory containing images')
    parser.add_argument('--epochs', type=int, default=50,
                       help='Number of epochs')
    parser.add_argument('--batch-size', type=int, default=32,
                       help='Batch size')
    parser.add_argument('--lr', type=float, default=0.001,
                       help='Learning rate')
    parser.add_argument('--model', type=str, default='resnet50',
                       choices=['resnet50', 'efficientnet'],
                       help='Model architecture')
    parser.add_argument('--device', type=str, default='cuda',
                       choices=['cuda', 'cpu'])
    parser.add_argument('--save-path', type=str, default='checkpoints/classifier_best.pth',
                       help='Path to save best model')
    
    return parser.parse_args()


def train_epoch(model, dataloader, criterion, optimizer, device):
    """Train for one epoch."""
    model.train()
    total_loss = 0.0
    
    for images, targets in dataloader:
        images = images.to(device)
        targets = targets.to(device)
        
        # Forward pass
        optimizer.zero_grad()
        predictions = model(images)
        loss = criterion(predictions, targets)
        
        # Backward pass
        loss.backward()
        optimizer.step()
        
        total_loss += loss.item()
    
    return total_loss / len(dataloader)


def evaluate(model, dataloader, criterion, device, dataset):
    """Evaluate model."""
    model.eval()
    total_loss = 0.0
    all_predictions = []
    all_targets = []
    
    with torch.no_grad():
        for images, targets in dataloader:
            images = images.to(device)
            targets = targets.to(device)
            
            predictions = model(images)
            loss = criterion(predictions, targets)
            
            total_loss += loss.item()
            
            # Denormalize for metrics
            pred_np = predictions.cpu().numpy()
            target_np = targets.cpu().numpy()
            
            for i in range(len(pred_np)):
                pred_denorm = dataset.denormalize_targets(pred_np[i])
                target_denorm = dataset.denormalize_targets(target_np[i])
                
                all_predictions.append(pred_denorm)
                all_targets.append(target_denorm)
    
    all_predictions = np.array(all_predictions)
    all_targets = np.array(all_targets)
    
    # Calculate metrics
    mae = np.mean(np.abs(all_predictions - all_targets), axis=0)
    mape = np.mean(np.abs((all_predictions - all_targets) / (all_targets + 1e-8)) * 100, axis=0)
    
    avg_loss = total_loss / len(dataloader)
    
    return avg_loss, mae, mape


def main():
    """Main training function."""
    args = parse_args()
    
    logger.info("=" * 60)
    logger.info("Blueprint Classifier Training")
    logger.info("=" * 60)
    
    # Set device
    device = torch.device(args.device if torch.cuda.is_available() else 'cpu')
    logger.info(f"Using device: {device}")
    
    # Load dataset
    logger.info("Loading dataset...")
    dataset = BlueprintClassifierDataset(
        csv_path=args.csv,
        image_dir=args.image_dir
    )
    
    # Split into train/val (80/20)
    train_size = int(0.8 * len(dataset))
    val_size = len(dataset) - train_size
    train_dataset, val_dataset = random_split(dataset, [train_size, val_size])
    
    logger.info(f"Train samples: {train_size}, Val samples: {val_size}")
    
    # Create dataloaders
    train_loader = DataLoader(
        train_dataset,
        batch_size=args.batch_size,
        shuffle=True,
        num_workers=4
    )
    
    val_loader = DataLoader(
        val_dataset,
        batch_size=args.batch_size,
        shuffle=False,
        num_workers=4
    )
    
    # Initialize model
    logger.info(f"Initializing {args.model} model...")
    if args.model == 'resnet50':
        model = BlueprintClassifier(pretrained=True)
    else:
        model = BlueprintClassifierEfficientNet(pretrained=True)
    
    model = model.to(device)
    
    # Loss and optimizer
    criterion = nn.MSELoss()
    optimizer = optim.Adam(model.parameters(), lr=args.lr)
    scheduler = optim.lr_scheduler.ReduceLROnPlateau(optimizer, mode='min', patience=5, factor=0.5)
    
    # Training loop
    best_val_loss = float('inf')
    
    logger.info("Starting training...")
    for epoch in range(args.epochs):
        train_loss = train_epoch(model, train_loader, criterion, optimizer, device)
        val_loss, mae, mape = evaluate(model, val_loader, criterion, device, dataset)
        
        scheduler.step(val_loss)
        
        logger.info(f"Epoch [{epoch+1}/{args.epochs}]")
        logger.info(f"  Train Loss: {train_loss:.4f}")
        logger.info(f"  Val Loss: {val_loss:.4f}")
        logger.info(f"  MAE: SquareFeet={mae[0]:.2f}, Beds={mae[1]:.2f}, Baths={mae[2]:.2f}, Garages={mae[3]:.2f}")
        logger.info(f"  MAPE: SquareFeet={mape[0]:.2f}%, Beds={mape[1]:.2f}%, Baths={mape[2]:.2f}%, Garages={mape[3]:.2f}%")
        
        # Save best model
        if val_loss < best_val_loss:
            best_val_loss = val_loss
            torch.save({
                'epoch': epoch,
                'model_state_dict': model.state_dict(),
                'optimizer_state_dict': optimizer.state_dict(),
                'val_loss': val_loss,
                'target_stats': dataset.get_target_stats()
            }, args.save_path)
            logger.info(f"  Saved best model to {args.save_path}")
    
    logger.info("Training complete!")


if __name__ == '__main__':
    main()

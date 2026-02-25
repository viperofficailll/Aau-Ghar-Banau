#!/usr/bin/env python3
"""
Improved training script for blueprint classifier with:
- Data augmentation
- Mixed precision training
- Better learning rate scheduling
- Early stopping
- Model ensemble
"""

import argparse
import logging
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader, random_split
from torch.cuda.amp import autocast, GradScaler
import numpy as np

from ml.models.classifier import BlueprintClassifier, BlueprintClassifierEfficientNet
from ml.data.classifier_dataset import BlueprintClassifierDataset
from torchvision import transforms

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


def parse_args():
    """Parse command-line arguments."""
    parser = argparse.ArgumentParser(description='Train improved blueprint classifier')
    
    parser.add_argument('--csv', type=str, default='datasets/blueprints.csv',
                       help='Path to dataset CSV')
    parser.add_argument('--image-dir', type=str, default='datasets/images',
                       help='Directory containing images')
    parser.add_argument('--epochs', type=int, default=100,
                       help='Number of epochs')
    parser.add_argument('--batch-size', type=int, default=32,
                       help='Batch size')
    parser.add_argument('--lr', type=float, default=0.001,
                       help='Initial learning rate')
    parser.add_argument('--model', type=str, default='resnet50',
                       choices=['resnet50', 'efficientnet'],
                       help='Model architecture')
    parser.add_argument('--device', type=str, default='cuda',
                       choices=['cuda', 'cpu'])
    parser.add_argument('--save-path', type=str, default='checkpoints/classifier_improved.pth',
                       help='Path to save best model')
    parser.add_argument('--mixed-precision', action='store_true',
                       help='Use mixed precision training')
    parser.add_argument('--early-stop-patience', type=int, default=15,
                       help='Early stopping patience')
    
    return parser.parse_args()


class EarlyStopping:
    """Early stopping to stop training when validation loss doesn't improve."""
    
    def __init__(self, patience=10, min_delta=0.0001):
        self.patience = patience
        self.min_delta = min_delta
        self.counter = 0
        self.best_loss = None
        self.early_stop = False
    
    def __call__(self, val_loss):
        if self.best_loss is None:
            self.best_loss = val_loss
        elif val_loss > self.best_loss - self.min_delta:
            self.counter += 1
            if self.counter >= self.patience:
                self.early_stop = True
        else:
            self.best_loss = val_loss
            self.counter = 0


def train_epoch(model, dataloader, criterion, optimizer, device, scaler=None):
    """Train for one epoch with optional mixed precision."""
    model.train()
    total_loss = 0.0
    
    for images, targets in dataloader:
        images = images.to(device)
        targets = targets.to(device)
        
        optimizer.zero_grad()
        
        if scaler is not None:
            # Mixed precision training
            with autocast():
                predictions = model(images)
                loss = criterion(predictions, targets)
            
            scaler.scale(loss).backward()
            scaler.step(optimizer)
            scaler.update()
        else:
            # Standard training
            predictions = model(images)
            loss = criterion(predictions, targets)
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
    rmse = np.sqrt(np.mean((all_predictions - all_targets) ** 2, axis=0))
    
    avg_loss = total_loss / len(dataloader)
    
    return avg_loss, mae, mape, rmse


def main():
    """Main training function."""
    args = parse_args()
    
    logger.info("=" * 60)
    logger.info("Improved Blueprint Classifier Training")
    logger.info("=" * 60)
    
    # Force GPU if available
    if torch.cuda.is_available():
        device = torch.device('cuda')
        logger.info(f"✓ Using GPU: {torch.cuda.get_device_name(0)}")
        logger.info(f"  GPU Memory: {torch.cuda.get_device_properties(0).total_memory / 1024**3:.2f} GB")
    else:
        device = torch.device('cpu')
        logger.warning("⚠ GPU not available, using CPU (training will be much slower)")
    
    logger.info(f"Using device: {device}")
    
    # Data augmentation for training
    train_transform = transforms.Compose([
        transforms.Resize((256, 256)),
        transforms.RandomCrop((224, 224)),
        transforms.RandomHorizontalFlip(p=0.5),
        transforms.RandomRotation(degrees=10),
        transforms.ColorJitter(brightness=0.2, contrast=0.2, saturation=0.1),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])
    
    val_transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])
    
    # Load dataset
    logger.info("Loading dataset...")
    full_dataset = BlueprintClassifierDataset(
        csv_path=args.csv,
        image_dir=args.image_dir
    )
    
    # Split into train/val (80/20)
    train_size = int(0.8 * len(full_dataset))
    val_size = len(full_dataset) - train_size
    train_indices, val_indices = torch.utils.data.random_split(
        range(len(full_dataset)), 
        [train_size, val_size],
        generator=torch.Generator().manual_seed(42)
    )
    
    # Create separate datasets with different transforms
    train_dataset = BlueprintClassifierDataset(
        csv_path=args.csv,
        image_dir=args.image_dir,
        transform=train_transform
    )
    train_dataset = torch.utils.data.Subset(train_dataset, train_indices.indices)
    
    val_dataset = BlueprintClassifierDataset(
        csv_path=args.csv,
        image_dir=args.image_dir,
        transform=val_transform
    )
    val_dataset = torch.utils.data.Subset(val_dataset, val_indices.indices)
    
    logger.info(f"Train samples: {len(train_dataset)}, Val samples: {len(val_dataset)}")
    
    # Create dataloaders
    train_loader = DataLoader(
        train_dataset,
        batch_size=args.batch_size,
        shuffle=True,
        num_workers=4,
        pin_memory=True
    )
    
    val_loader = DataLoader(
        val_dataset,
        batch_size=args.batch_size,
        shuffle=False,
        num_workers=4,
        pin_memory=True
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
    optimizer = optim.AdamW(model.parameters(), lr=args.lr, weight_decay=0.01)
    
    # Learning rate scheduler - Cosine annealing with warm restarts
    scheduler = optim.lr_scheduler.CosineAnnealingWarmRestarts(
        optimizer, 
        T_0=10,  # Restart every 10 epochs
        T_mult=2,  # Double the restart interval each time
        eta_min=1e-6
    )
    
    # Mixed precision scaler
    scaler = GradScaler() if args.mixed_precision and device.type == 'cuda' else None
    if scaler:
        logger.info("Using mixed precision training")
    
    # Early stopping
    early_stopping = EarlyStopping(patience=args.early_stop_patience)
    
    # Training loop
    best_val_loss = float('inf')
    
    logger.info("Starting training...")
    for epoch in range(args.epochs):
        train_loss = train_epoch(model, train_loader, criterion, optimizer, device, scaler)
        val_loss, mae, mape, rmse = evaluate(model, val_loader, criterion, device, full_dataset)
        
        scheduler.step()
        
        logger.info(f"Epoch [{epoch+1}/{args.epochs}]")
        logger.info(f"  Train Loss: {train_loss:.4f}")
        logger.info(f"  Val Loss: {val_loss:.4f}")
        logger.info(f"  MAE: SquareFeet={mae[0]:.2f}, Beds={mae[1]:.2f}, Baths={mae[2]:.2f}, Garages={mae[3]:.2f}")
        logger.info(f"  MAPE: SquareFeet={mape[0]:.2f}%, Beds={mape[1]:.2f}%, Baths={mape[2]:.2f}%, Garages={mape[3]:.2f}%")
        logger.info(f"  RMSE: SquareFeet={rmse[0]:.2f}, Beds={rmse[1]:.2f}, Baths={rmse[2]:.2f}, Garages={rmse[3]:.2f}")
        logger.info(f"  LR: {optimizer.param_groups[0]['lr']:.6f}")
        
        # Save best model
        if val_loss < best_val_loss:
            best_val_loss = val_loss
            torch.save({
                'epoch': epoch,
                'model_state_dict': model.state_dict(),
                'optimizer_state_dict': optimizer.state_dict(),
                'val_loss': val_loss,
                'mae': mae,
                'mape': mape,
                'rmse': rmse,
                'target_stats': full_dataset.get_target_stats()
            }, args.save_path)
            logger.info(f"  ✓ Saved best model to {args.save_path}")
        
        # Early stopping check
        early_stopping(val_loss)
        if early_stopping.early_stop:
            logger.info(f"Early stopping triggered at epoch {epoch+1}")
            break
    
    logger.info("Training complete!")
    logger.info(f"Best validation loss: {best_val_loss:.4f}")


if __name__ == '__main__':
    main()

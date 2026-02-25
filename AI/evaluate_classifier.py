#!/usr/bin/env python3
"""
Evaluation script for blueprint classifier.
Generates detailed metrics, visualizations, and error analysis.
"""

import argparse
import torch
import numpy as np
import matplotlib.pyplot as plt
from torch.utils.data import DataLoader, random_split
from sklearn.metrics import r2_score, mean_squared_error
import seaborn as sns

from ml.models.classifier import BlueprintClassifier
from ml.data.classifier_dataset import BlueprintClassifierDataset


def evaluate_model(model, dataloader, device, dataset):
    """Evaluate model and return detailed metrics."""
    model.eval()
    
    all_predictions = []
    all_targets = []
    
    with torch.no_grad():
        for images, targets in dataloader:
            images = images.to(device)
            predictions = model(images)
            
            # Denormalize
            pred_np = predictions.cpu().numpy()
            target_np = targets.numpy()
            
            for i in range(len(pred_np)):
                pred_denorm = dataset.denormalize_targets(pred_np[i])
                target_denorm = dataset.denormalize_targets(target_np[i])
                
                all_predictions.append(pred_denorm)
                all_targets.append(target_denorm)
    
    all_predictions = np.array(all_predictions)
    all_targets = np.array(all_targets)
    
    return all_predictions, all_targets


def calculate_metrics(predictions, targets):
    """Calculate comprehensive metrics."""
    feature_names = ['SquareFeet', 'Beds', 'Baths', 'Garages']
    
    metrics = {}
    for i, name in enumerate(feature_names):
        pred = predictions[:, i]
        true = targets[:, i]
        
        mae = np.mean(np.abs(pred - true))
        mse = mean_squared_error(true, pred)
        rmse = np.sqrt(mse)
        mape = np.mean(np.abs((pred - true) / (true + 1e-8))) * 100
        r2 = r2_score(true, pred)
        
        metrics[name] = {
            'MAE': mae,
            'MSE': mse,
            'RMSE': rmse,
            'MAPE': mape,
            'R2': r2
        }
    
    return metrics


def plot_predictions(predictions, targets, save_path='evaluation_plots.png'):
    """Create visualization plots."""
    feature_names = ['SquareFeet', 'Beds', 'Baths', 'Garages']
    
    fig, axes = plt.subplots(2, 2, figsize=(15, 12))
    axes = axes.flatten()
    
    for i, (ax, name) in enumerate(zip(axes, feature_names)):
        pred = predictions[:, i]
        true = targets[:, i]
        
        # Scatter plot
        ax.scatter(true, pred, alpha=0.5, s=20)
        
        # Perfect prediction line
        min_val = min(true.min(), pred.min())
        max_val = max(true.max(), pred.max())
        ax.plot([min_val, max_val], [min_val, max_val], 'r--', lw=2, label='Perfect Prediction')
        
        # Calculate R²
        r2 = r2_score(true, pred)
        mae = np.mean(np.abs(pred - true))
        
        ax.set_xlabel(f'True {name}', fontsize=12)
        ax.set_ylabel(f'Predicted {name}', fontsize=12)
        ax.set_title(f'{name}\nR² = {r2:.3f}, MAE = {mae:.2f}', fontsize=14)
        ax.legend()
        ax.grid(True, alpha=0.3)
    
    plt.tight_layout()
    plt.savefig(save_path, dpi=300, bbox_inches='tight')
    print(f"Plots saved to {save_path}")


def print_metrics(metrics):
    """Print metrics in a formatted table."""
    print("\n" + "="*80)
    print("CLASSIFIER EVALUATION RESULTS")
    print("="*80)
    
    print(f"\n{'Feature':<15} {'MAE':<12} {'RMSE':<12} {'MAPE':<12} {'R²':<12}")
    print("-"*80)
    
    for feature, vals in metrics.items():
        print(f"{feature:<15} {vals['MAE']:<12.2f} {vals['RMSE']:<12.2f} "
              f"{vals['MAPE']:<12.2f}% {vals['R2']:<12.3f}")
    
    print("="*80)
    
    # Overall accuracy
    avg_r2 = np.mean([v['R2'] for v in metrics.values()])
    print(f"\nOverall R² Score: {avg_r2:.3f}")
    print(f"Overall Accuracy: {avg_r2 * 100:.1f}%")
    print("\n")


def main():
    parser = argparse.ArgumentParser(description='Evaluate blueprint classifier')
    parser.add_argument('--model-path', type=str, default='checkpoints/classifier_best.pth',
                       help='Path to trained model')
    parser.add_argument('--csv', type=str, default='datasets/blueprints.csv')
    parser.add_argument('--image-dir', type=str, default='datasets/images')
    parser.add_argument('--device', type=str, default='cuda')
    parser.add_argument('--output', type=str, default='evaluation_plots.png')
    
    args = parser.parse_args()
    
    # Set device
    device = torch.device(args.device if torch.cuda.is_available() else 'cpu')
    print(f"Using device: {device}")
    
    # Load dataset
    print("Loading dataset...")
    dataset = BlueprintClassifierDataset(
        csv_path=args.csv,
        image_dir=args.image_dir
    )
    
    # Split (same as training)
    train_size = int(0.8 * len(dataset))
    val_size = len(dataset) - train_size
    _, val_dataset = random_split(dataset, [train_size, val_size])
    
    val_loader = DataLoader(val_dataset, batch_size=32, shuffle=False)
    
    # Load model
    print("Loading model...")
    model = BlueprintClassifier()
    checkpoint = torch.load(args.model_path, map_location=device, weights_only=False)
    model.load_state_dict(checkpoint['model_state_dict'])
    model = model.to(device)
    
    print(f"Model loaded from epoch {checkpoint['epoch']}")
    
    # Evaluate
    print("Evaluating...")
    predictions, targets = evaluate_model(model, val_loader, device, dataset)
    
    # Calculate metrics
    metrics = calculate_metrics(predictions, targets)
    
    # Print results
    print_metrics(metrics)
    
    # Create plots
    plot_predictions(predictions, targets, args.output)
    
    print("Evaluation complete!")


if __name__ == '__main__':
    main()

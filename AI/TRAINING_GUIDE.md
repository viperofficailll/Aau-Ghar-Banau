# AI Model Training Guide

This guide explains how to retrain the AI models with improved techniques for better results.

## Overview

The system uses three AI models:
1. **GAN (Generator)** - Creates new blueprint images from parameters
2. **Classifier** - Predicts house features from blueprint images
3. **KNN Recommender** - Finds similar blueprints based on features

## Improvements Made

### GAN Improvements
- **WGAN-GP Loss**: More stable training with gradient penalty
- **Increased Model Capacity**: 96 filters instead of 64
- **Better Optimizers**: Adam with β1=0.0, β2=0.9
- **Learning Rate Scheduling**: Cosine annealing for smooth convergence
- **Data Augmentation**: Horizontal flip, rotation, color jitter
- **Gradient Clipping**: Prevents exploding gradients
- **5:1 D:G Training Ratio**: Discriminator trains 5x per generator update

### Classifier Improvements
- **Data Augmentation**: Random crops, flips, rotations, color jitter
- **Mixed Precision Training**: Faster training with FP16
- **Better Optimizer**: AdamW with weight decay
- **Cosine Annealing with Warm Restarts**: Better learning rate schedule
- **Early Stopping**: Prevents overfitting
- **Additional Metrics**: RMSE alongside MAE and MAPE

## Training Instructions

### 1. Train Improved GAN

#### Basic Training (Standard GAN)
```bash
cd AI
python train_improved_gan.py --epochs 100 --batch-size 32
```

#### Advanced Training (WGAN-GP - Recommended)
```bash
python train_improved_gan.py \
    --epochs 150 \
    --batch-size 32 \
    --use-wgan \
    --lambda-gp 10 \
    --device cuda
```

#### Resume Training
```bash
python train_improved_gan.py \
    --epochs 50 \
    --resume checkpoints/improved_gan_epoch_100.pth \
    --use-wgan
```

**Expected Results:**
- Better image quality with sharper details
- More stable training (less mode collapse)
- Discriminator loss should stabilize around 0-5
- Generator loss should decrease steadily

### 2. Train Improved Classifier

#### Basic Training
```bash
python train_improved_classifier.py \
    --epochs 100 \
    --batch-size 32 \
    --model resnet50
```

#### With Mixed Precision (Faster)
```bash
python train_improved_classifier.py \
    --epochs 100 \
    --batch-size 32 \
    --model resnet50 \
    --mixed-precision \
    --device cuda
```

#### Using EfficientNet (Lighter Model)
```bash
python train_improved_classifier.py \
    --epochs 100 \
    --batch-size 32 \
    --model efficientnet \
    --mixed-precision
```

**Expected Results:**
- MAE (Mean Absolute Error):
  - SquareFeet: < 200
  - Beds: < 0.5
  - Baths: < 0.3
  - Garages: < 0.4
- MAPE (Mean Absolute Percentage Error): < 10% for all features

### 3. Train KNN Recommender

```bash
python train_knn_recommender.py
```

This is fast and doesn't require GPU. It builds a KNN index from the dataset.

## Monitoring Training

### Check Training Progress

**GAN Training:**
```bash
# View samples
ls -lh samples/improved_gan_*.png

# Check latest checkpoint
ls -lh checkpoints/improved_gan_*.pth
```

**Classifier Training:**
```bash
# Training logs show:
# - Train/Val Loss
# - MAE, MAPE, RMSE for each feature
# - Current learning rate
```

### TensorBoard (Optional)

To add TensorBoard logging, install:
```bash
pip install tensorboard
```

Then modify training scripts to log metrics.

## Hyperparameter Tuning

### GAN Hyperparameters

| Parameter | Default | Range | Effect |
|-----------|---------|-------|--------|
| `--epochs` | 100 | 50-200 | More epochs = better quality but longer training |
| `--batch-size` | 32 | 16-64 | Larger = faster but needs more VRAM |
| `--lambda-gp` | 10 | 5-20 | Higher = more stable but slower convergence |
| Learning Rate (G) | 0.0001 | 0.00005-0.0002 | Lower = more stable |
| Learning Rate (D) | 0.0004 | 0.0002-0.0008 | Should be 4x generator LR |

### Classifier Hyperparameters

| Parameter | Default | Range | Effect |
|-----------|---------|-------|--------|
| `--epochs` | 100 | 50-150 | More epochs with early stopping |
| `--batch-size` | 32 | 16-64 | Larger = faster training |
| `--lr` | 0.001 | 0.0001-0.01 | Lower = more stable |
| `--early-stop-patience` | 15 | 10-20 | Higher = more training before stopping |

## Troubleshooting

### GAN Issues

**Problem: Mode Collapse (all images look the same)**
- Solution: Use WGAN-GP (`--use-wgan`)
- Increase `--lambda-gp` to 15-20
- Reduce generator learning rate

**Problem: Training Unstable (losses oscillate wildly)**
- Solution: Reduce learning rates by 50%
- Increase gradient penalty coefficient
- Use smaller batch size

**Problem: Poor Image Quality**
- Solution: Train for more epochs (150-200)
- Increase model capacity (modify `ngf` in code)
- Check dataset quality

### Classifier Issues

**Problem: High Validation Loss**
- Solution: More data augmentation
- Reduce learning rate
- Use early stopping

**Problem: Overfitting (train loss << val loss)**
- Solution: Increase dropout
- More data augmentation
- Reduce model complexity

**Problem: Out of Memory**
- Solution: Reduce batch size
- Use mixed precision (`--mixed-precision`)
- Use EfficientNet instead of ResNet50

## Deployment

### 1. Update Backend to Use New Models

After training, copy the best checkpoints:

```bash
# Copy improved GAN
cp checkpoints/improved_gan_final.pth checkpoints/simple_gan_final.pth

# Copy improved classifier
cp checkpoints/classifier_improved.pth checkpoints/classifier_best.pth
```

### 2. Restart Backend

```bash
cd ../backend
python app.py
```

The backend will automatically load the new models.

### 3. Test the Models

```bash
# Test the system
cd ..
python test_system.py
```

## Performance Benchmarks

### Before Improvements
- GAN: Blurry images, mode collapse after 50 epochs
- Classifier MAE: SquareFeet=300, Beds=0.8, Baths=0.5, Garages=0.6

### After Improvements (Expected)
- GAN: Sharp images, stable training for 150+ epochs
- Classifier MAE: SquareFeet=150, Beds=0.4, Baths=0.25, Garages=0.3

## Advanced: Custom Modifications

### Increase Model Capacity

Edit `AI/ml/models/simple_gan.py`:
```python
# Change from ngf=64 to ngf=128
generator = SimpleGenerator(ngf=128)
discriminator = SimpleDiscriminator(ndf=128)
```

### Add More Data Augmentation

Edit training script:
```python
transform = transforms.Compose([
    transforms.Resize((128, 128)),
    transforms.RandomHorizontalFlip(p=0.5),
    transforms.RandomVerticalFlip(p=0.2),  # Add this
    transforms.RandomRotation(degrees=10),  # Increase from 5
    transforms.ColorJitter(brightness=0.2, contrast=0.2),  # Increase
    transforms.ToTensor(),
    transforms.Normalize([0.5, 0.5, 0.5], [0.5, 0.5, 0.5])
])
```

### Use Different Architectures

For classifier, try:
- ResNet101 (more capacity)
- EfficientNet-B3 (better accuracy)
- Vision Transformer (ViT) for state-of-the-art results

## Next Steps

1. Train improved GAN for 150 epochs with WGAN-GP
2. Train improved classifier for 100 epochs with mixed precision
3. Evaluate results using `evaluate_classifier.py`
4. Deploy best models to production
5. Monitor real-world performance and iterate

## Resources

- [WGAN-GP Paper](https://arxiv.org/abs/1704.00028)
- [EfficientNet Paper](https://arxiv.org/abs/1905.11946)
- [PyTorch Mixed Precision](https://pytorch.org/docs/stable/amp.html)
- [Data Augmentation Best Practices](https://pytorch.org/vision/stable/transforms.html)

# Quick Start: Retrain AI Models for Better Results

This guide will help you quickly retrain the AI models with improved techniques.

## Prerequisites

1. **Python 3.8+** installed
2. **PyTorch** with CUDA support (recommended) or CPU
3. **Dataset** in `datasets/` folder

## Installation

```bash
cd AI
pip install -r requirements.txt
```

## Option 1: Automated Training (Recommended)

### Windows
```bash
train_all_improved.bat
```

### Linux/Mac
```bash
chmod +x train_all_improved.sh
./train_all_improved.sh
```

This will train all three models automatically with optimal settings.

**Training Time:**
- With GPU: ~4-6 hours
- With CPU: ~24-48 hours

## Option 2: Manual Training

### Step 1: Train GAN (150 epochs)
```bash
python train_improved_gan.py --epochs 150 --batch-size 32 --use-wgan
```

### Step 2: Train Classifier (100 epochs)
```bash
python train_improved_classifier.py --epochs 100 --batch-size 32 --mixed-precision
```

### Step 3: Train KNN Recommender
```bash
python train_knn_recommender.py
```

## Deploy Improved Models

After training completes:

```bash
# Copy improved models to production
cp checkpoints/improved_gan_final.pth checkpoints/simple_gan_final.pth
cp checkpoints/classifier_improved.pth checkpoints/classifier_best.pth

# Restart backend
cd backend
python app.py
```

## Verify Improvements

```bash
# Test the system
python test_system.py

# Evaluate classifier
python evaluate_classifier.py
```

## Expected Improvements

### Before
- **GAN**: Blurry images, unstable training
- **Classifier MAE**: SquareFeet=300, Beds=0.8

### After
- **GAN**: Sharp images, stable training
- **Classifier MAE**: SquareFeet=150, Beds=0.4

## Troubleshooting

### Out of Memory
```bash
# Reduce batch size
python train_improved_gan.py --batch-size 16
python train_improved_classifier.py --batch-size 16
```

### Slow Training
```bash
# Use CPU if GPU is not available
python train_improved_gan.py --device cpu
```

### Resume Training
```bash
# Resume from checkpoint
python train_improved_gan.py --resume checkpoints/improved_gan_epoch_100.pth
```

## Need Help?

See `TRAINING_GUIDE.md` for detailed documentation.

## Key Improvements

1. **WGAN-GP Loss** - More stable GAN training
2. **Data Augmentation** - Better generalization
3. **Mixed Precision** - Faster training
4. **Learning Rate Scheduling** - Smoother convergence
5. **Early Stopping** - Prevents overfitting
6. **Increased Model Capacity** - Better quality

Start training now and see the improvements!

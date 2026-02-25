#!/bin/bash
# Automated training script for all improved models

echo "========================================="
echo "AI Model Training - Improved Version"
echo "========================================="
echo ""

# Check if CUDA is available
if command -v nvidia-smi &> /dev/null; then
    echo "✓ CUDA detected"
    DEVICE="cuda"
else
    echo "⚠ CUDA not found, using CPU (training will be slower)"
    DEVICE="cpu"
fi

echo ""
echo "Step 1/3: Training Improved GAN (WGAN-GP)"
echo "========================================="
python train_improved_gan.py \
    --epochs 150 \
    --batch-size 32 \
    --use-wgan \
    --lambda-gp 10 \
    --device $DEVICE

if [ $? -ne 0 ]; then
    echo "❌ GAN training failed"
    exit 1
fi

echo ""
echo "Step 2/3: Training Improved Classifier"
echo "========================================="
python train_improved_classifier.py \
    --epochs 100 \
    --batch-size 32 \
    --model resnet50 \
    --mixed-precision \
    --device $DEVICE

if [ $? -ne 0 ]; then
    echo "❌ Classifier training failed"
    exit 1
fi

echo ""
echo "Step 3/3: Training KNN Recommender"
echo "========================================="
python train_knn_recommender.py

if [ $? -ne 0 ]; then
    echo "❌ KNN training failed"
    exit 1
fi

echo ""
echo "========================================="
echo "✓ All models trained successfully!"
echo "========================================="
echo ""
echo "Next steps:"
echo "1. Copy improved models to production:"
echo "   cp checkpoints/improved_gan_final.pth checkpoints/simple_gan_final.pth"
echo "   cp checkpoints/classifier_improved.pth checkpoints/classifier_best.pth"
echo ""
echo "2. Restart the backend:"
echo "   cd backend && python app.py"
echo ""
echo "3. Test the system:"
echo "   python test_system.py"
echo ""

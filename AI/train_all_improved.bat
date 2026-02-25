@echo off
REM Automated training script for all improved models (Windows)

echo =========================================
echo AI Model Training - Improved Version
echo =========================================
echo.

REM Check if CUDA is available
nvidia-smi >nul 2>&1
if %errorlevel% == 0 (
    echo [32m✓ CUDA detected[0m
    set DEVICE=cuda
) else (
    echo [33m⚠ CUDA not found, using CPU (training will be slower)[0m
    set DEVICE=cpu
)

echo.
echo Step 1/3: Training Improved GAN (WGAN-GP)
echo =========================================
python train_improved_gan.py --epochs 150 --batch-size 32 --use-wgan --lambda-gp 10 --device %DEVICE%

if %errorlevel% neq 0 (
    echo [31m❌ GAN training failed[0m
    exit /b 1
)

echo.
echo Step 2/3: Training Improved Classifier
echo =========================================
python train_improved_classifier.py --epochs 100 --batch-size 32 --model resnet50 --mixed-precision --device %DEVICE%

if %errorlevel% neq 0 (
    echo [31m❌ Classifier training failed[0m
    exit /b 1
)

echo.
echo Step 3/3: Training KNN Recommender
echo =========================================
python train_knn_recommender.py

if %errorlevel% neq 0 (
    echo [31m❌ KNN training failed[0m
    exit /b 1
)

echo.
echo =========================================
echo [32m✓ All models trained successfully![0m
echo =========================================
echo.
echo Next steps:
echo 1. Copy improved models to production:
echo    copy checkpoints\improved_gan_final.pth checkpoints\simple_gan_final.pth
echo    copy checkpoints\classifier_improved.pth checkpoints\classifier_best.pth
echo.
echo 2. Restart the backend:
echo    cd backend ^&^& python app.py
echo.
echo 3. Test the system:
echo    python test_system.py
echo.

pause

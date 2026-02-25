@echo off
echo =========================================
echo PyTorch GPU Installation
echo =========================================
echo.

echo Checking for NVIDIA GPU...
nvidia-smi >nul 2>&1
if %errorlevel% neq 0 (
    echo [31mNo NVIDIA GPU detected or drivers not installed[0m
    echo Please install NVIDIA drivers from: https://www.nvidia.com/Download/index.aspx
    pause
    exit /b 1
)

echo [32m✓ NVIDIA GPU detected[0m
echo.

echo Uninstalling CPU-only PyTorch...
pip uninstall -y torch torchvision torchaudio

echo.
echo Installing PyTorch with CUDA 11.8 support...
echo This may take a few minutes...
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118

echo.
echo Verifying GPU detection...
python -c "import torch; print('CUDA Available:', torch.cuda.is_available()); print('GPU Name:', torch.cuda.get_device_name(0) if torch.cuda.is_available() else 'N/A'); print('GPU Memory:', round(torch.cuda.get_device_properties(0).total_memory / 1024**3, 2), 'GB' if torch.cuda.is_available() else '')"

echo.
if %errorlevel% == 0 (
    echo [32m✓ PyTorch GPU installation complete![0m
    echo.
    echo You can now train models with GPU acceleration:
    echo   python train_improved_gan.py --epochs 150
) else (
    echo [31m❌ Installation failed[0m
    echo Please check the error messages above
)

echo.
pause

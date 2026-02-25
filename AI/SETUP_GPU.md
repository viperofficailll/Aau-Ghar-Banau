# GPU Setup Guide for Windows

This guide will help you set up GPU acceleration for training the AI models.

## Quick Check

Run this first to check your current setup:
```powershell
cd AI
python check_gpu.py
```

This will tell you exactly what's working and what needs to be fixed.

## Current Issue: Driver Update Required

Your system has PyTorch 2.10.0 with CUDA 13.0 installed, but your NVIDIA drivers are outdated.

### Symptoms:
- `torch.cuda.is_available()` returns `False`
- Error: `cudaErrorNotSupported, likely using older driver`

### Solution: Update NVIDIA Drivers

1. **Find your GPU model:**
   ```powershell
   nvidia-smi
   ```
   If this doesn't work, check Device Manager → Display adapters

2. **Download latest drivers:**
   - Go to: https://www.nvidia.com/Download/index.aspx
   - Select your GPU model
   - Download the latest driver (version 550+ required for CUDA 13.0)

3. **Install the driver:**
   - Run the downloaded installer
   - Choose "Custom Installation" → "Clean Install" (recommended)
   - Restart your computer

4. **Verify GPU is working:**
   ```powershell
   cd AI
   python check_gpu.py
   ```
   You should see: `CUDA Available: True`

## Alternative: Train on CPU (No Driver Update Needed)

If you can't update drivers right now, you can still train on CPU:

```powershell
cd AI
python train_improved_gan.py --epochs 50 --batch-size 16 --device cpu
```

Note: CPU training is 10-20x slower than GPU training.

## Python Version Note

You're using Python 3.14.3, which is very new. PyTorch has limited support for it:
- ✅ `torch` and `torchvision` work fine
- ❌ `torchaudio` is not available (but not needed for this project)

If you encounter other compatibility issues, consider using Python 3.11 or 3.12.

## Step-by-Step: Complete Fresh Setup (If Needed)

### 1. Check Your GPU

```powershell
nvidia-smi
```

Note your GPU model and driver version.

### 2. Update NVIDIA Drivers

Download from: https://www.nvidia.com/Download/index.aspx
- Required: Driver version 550+ for CUDA 13.0
- Restart after installation

### 3. Verify PyTorch Installation

```powershell
cd AI
python check_gpu.py
```

### 4. If PyTorch needs reinstalling:

```powershell
# Uninstall current version
python -m pip uninstall torch torchvision

# Install CUDA 12.1 version (more compatible with older drivers)
python -m pip install torch torchvision --index-url https://download.pytorch.org/whl/cu121
```

## Troubleshooting

### "CUDA Available: False" after driver update

1. Restart your computer (important!)
2. Run `nvidia-smi` to verify driver is working
3. Run `python check_gpu.py` again
4. If still not working, reinstall PyTorch (see step 4 above)

### "nvidia-smi not found"

Your NVIDIA drivers are not installed at all. Download from:
https://www.nvidia.com/Download/index.aspx

### Training is slow even with GPU

1. Check GPU usage: `nvidia-smi` (should show python process)
2. Verify you're not using `--device cpu` flag
3. Increase batch size if you have VRAM available
4. Close other GPU-intensive applications (games, video editing, etc.)

### "pip not found" or "pip3 not found"

Use `python -m pip` instead:
```powershell
python -m pip install torch torchvision --index-url https://download.pytorch.org/whl/cu121
```

## Performance Tips

- Use larger batch sizes (32-64) with GPU
- Enable mixed precision training (automatic in improved scripts)
- Monitor GPU memory with `nvidia-smi`
- Close other GPU-intensive applications

## Expected Training Times

With GPU (GTX 1660 or better):
- GAN: ~2-3 hours for 150 epochs
- Classifier: ~30-45 minutes for 50 epochs

Without GPU (CPU only):
- GAN: ~20-30 hours for 150 epochs
- Classifier: ~5-8 hours for 50 epochs

## Next Steps

Once GPU is working:
```powershell
cd AI
.\train_all_improved.bat
```

Or train individual models:
```powershell
# GAN with GPU
python train_improved_gan.py --epochs 150 --batch-size 32 --use-wgan

# Classifier with GPU
python train_improved_classifier.py --epochs 50 --batch-size 32
```

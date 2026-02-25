#!/usr/bin/env python3
"""
GPU Detection and Setup Check Script
Run this to verify your GPU setup before training.
"""

import sys
import warnings

# Suppress CUDA warnings
warnings.filterwarnings('ignore', category=UserWarning, module='torch.cuda')

print("=" * 60)
print("GPU Setup Check")
print("=" * 60)

# Check Python version
print(f"\n1. Python Version: {sys.version}")
if sys.version_info >= (3, 14):
    print("   ⚠️  WARNING: Python 3.14+ may have limited PyTorch support")
    print("   💡 Consider using Python 3.11 or 3.12 for best compatibility")

# Check PyTorch
try:
    import torch
    print(f"\n2. PyTorch Version: {torch.__version__}")
    
    # Check CUDA availability
    cuda_available = torch.cuda.is_available()
    print(f"\n3. CUDA Available: {cuda_available}")
    
    if cuda_available:
        print(f"   ✅ GPU Detected!")
        print(f"   GPU Name: {torch.cuda.get_device_name(0)}")
        print(f"   GPU Count: {torch.cuda.device_count()}")
        print(f"   CUDA Version: {torch.version.cuda}")
        print(f"   cuDNN Version: {torch.backends.cudnn.version()}")
        
        # Test GPU
        try:
            x = torch.randn(100, 100).cuda()
            y = x @ x.T
            print(f"   ✅ GPU Test: PASSED")
        except Exception as e:
            print(f"   ❌ GPU Test: FAILED - {e}")
    else:
        print(f"   ❌ No GPU detected")
        print(f"\n   Possible reasons:")
        print(f"   1. NVIDIA drivers are outdated")
        print(f"   2. PyTorch CPU-only version is installed")
        print(f"   3. No NVIDIA GPU in system")
        
        # Check for driver issues
        try:
            torch.cuda.device_count()
        except Exception as e:
            if "cudaErrorNotSupported" in str(e) or "older driver" in str(e):
                print(f"\n   🔧 SOLUTION: Update NVIDIA drivers")
                print(f"   Download from: https://www.nvidia.com/Download/index.aspx")
                print(f"   Required: Driver version 550+ for CUDA 13.0")
    
    # Check torchvision
    try:
        import torchvision
        print(f"\n4. Torchvision Version: {torchvision.__version__}")
    except ImportError:
        print(f"\n4. Torchvision: ❌ NOT INSTALLED")
        print(f"   Install with: python -m pip install torchvision")
    
    # Check torchaudio (optional)
    try:
        import torchaudio
        print(f"\n5. Torchaudio Version: {torchaudio.__version__}")
    except ImportError:
        print(f"\n5. Torchaudio: ⚠️  NOT INSTALLED (optional, not needed for training)")
    
    # Recommendations
    print("\n" + "=" * 60)
    print("RECOMMENDATIONS")
    print("=" * 60)
    
    if cuda_available:
        print("✅ Your system is ready for GPU training!")
        print("\nTo start training:")
        print("  python train_improved_gan.py --epochs 150 --batch-size 32 --use-wgan")
    else:
        print("⚠️  GPU not available. You can still train on CPU:")
        print("\nOption 1: Train on CPU (slower)")
        print("  python train_improved_gan.py --epochs 50 --batch-size 16 --device cpu")
        print("\nOption 2: Fix GPU support")
        print("  1. Update NVIDIA drivers: https://www.nvidia.com/Download/index.aspx")
        print("  2. Restart computer")
        print("  3. Run this script again to verify")
        
except ImportError as e:
    print(f"\n❌ PyTorch not installed: {e}")
    print(f"\nInstall PyTorch:")
    print(f"  python -m pip install torch torchvision --index-url https://download.pytorch.org/whl/cu121")

print("\n" + "=" * 60)

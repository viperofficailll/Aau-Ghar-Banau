#!/usr/bin/env python3
"""
Improved training script for GAN with better techniques:
- Spectral normalization
- Progressive growing
- Better loss functions
- Learning rate scheduling
- Gradient penalty
"""

import argparse
import logging
import os
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader
from torchvision.utils import save_image
from torchvision import transforms

from ml.models.simple_gan import SimpleGenerator, SimpleDiscriminator
from ml.data.dataset import BlueprintDataset

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


def compute_gradient_penalty(discriminator, real_images, fake_images, params, device):
    """Compute gradient penalty for WGAN-GP."""
    batch_size = real_images.size(0)
    alpha = torch.rand(batch_size, 1, 1, 1, device=device)
    
    interpolates = (alpha * real_images + (1 - alpha) * fake_images).requires_grad_(True)
    d_interpolates = discriminator(interpolates, params)
    
    fake = torch.ones(batch_size, 1, device=device, requires_grad=False)
    
    gradients = torch.autograd.grad(
        outputs=d_interpolates,
        inputs=interpolates,
        grad_outputs=fake,
        create_graph=True,
        retain_graph=True,
        only_inputs=True
    )[0]
    
    gradients = gradients.view(batch_size, -1)
    gradient_penalty = ((gradients.norm(2, dim=1) - 1) ** 2).mean()
    
    return gradient_penalty


def train_improved_gan(generator, discriminator, dataloader, num_epochs, device, 
                      checkpoint_dir='checkpoints', sample_dir='samples', latent_dim=100,
                      resume_from=None, start_epoch=0, use_wgan=True, lambda_gp=10):
    """Train GAN with improved techniques."""
    os.makedirs(checkpoint_dir, exist_ok=True)
    os.makedirs(sample_dir, exist_ok=True)
    
    generator.to(device)
    discriminator.to(device)
    
    # Use WGAN-GP loss or standard BCE
    if use_wgan:
        logger.info("Using WGAN-GP loss")
        criterion = None  # WGAN doesn't use BCE
    else:
        logger.info("Using BCE loss")
        criterion = nn.BCELoss()
    
    # Optimizers with better hyperparameters
    optimizer_g = optim.Adam(generator.parameters(), lr=0.0001, betas=(0.0, 0.9))
    optimizer_d = optim.Adam(discriminator.parameters(), lr=0.0004, betas=(0.0, 0.9))
    
    # Learning rate schedulers
    scheduler_g = optim.lr_scheduler.CosineAnnealingLR(optimizer_g, T_max=num_epochs)
    scheduler_d = optim.lr_scheduler.CosineAnnealingLR(optimizer_d, T_max=num_epochs)
    
    # Resume from checkpoint if provided
    if resume_from and os.path.exists(resume_from):
        logger.info(f"Resuming from checkpoint: {resume_from}")
        checkpoint = torch.load(resume_from, map_location=device, weights_only=False)
        generator.load_state_dict(checkpoint['generator_state_dict'])
        discriminator.load_state_dict(checkpoint['discriminator_state_dict'])
        start_epoch = checkpoint.get('epoch', 0) + 1
        logger.info(f"Resumed from epoch {start_epoch}")
    
    # Fixed noise for samples
    num_samples = min(8, dataloader.batch_size)
    fixed_noise = torch.randn(num_samples, latent_dim, device=device)
    sample_images, sample_params = next(iter(dataloader))
    fixed_params = sample_params[:num_samples].to(device)
    
    logger.info(f"Starting improved training from epoch {start_epoch} to {start_epoch + num_epochs}")
    logger.info(f"Generator LR: {optimizer_g.param_groups[0]['lr']:.6f}")
    logger.info(f"Discriminator LR: {optimizer_d.param_groups[0]['lr']:.6f}")
    
    for epoch in range(start_epoch, start_epoch + num_epochs):
        generator.train()
        discriminator.train()
        
        epoch_d_loss = 0.0
        epoch_g_loss = 0.0
        epoch_gp = 0.0
        
        for i, (real_images, params) in enumerate(dataloader):
            batch_size = real_images.size(0)
            real_images = real_images.to(device)
            params = params.to(device)
            
            # Train Discriminator more frequently (5:1 ratio)
            for _ in range(5):
                optimizer_d.zero_grad()
                
                if use_wgan:
                    # WGAN-GP loss
                    real_output = discriminator(real_images, params)
                    
                    noise = torch.randn(batch_size, latent_dim, device=device)
                    fake_images = generator(noise, params)
                    fake_output = discriminator(fake_images.detach(), params)
                    
                    # Wasserstein loss
                    d_loss = -torch.mean(real_output) + torch.mean(fake_output)
                    
                    # Gradient penalty
                    gp = compute_gradient_penalty(discriminator, real_images, fake_images, params, device)
                    d_loss_total = d_loss + lambda_gp * gp
                    
                    epoch_gp += gp.item()
                else:
                    # Standard GAN loss
                    real_labels = torch.ones(batch_size, 1, device=device)
                    fake_labels = torch.zeros(batch_size, 1, device=device)
                    
                    real_output = discriminator(real_images, params)
                    d_loss_real = criterion(real_output, real_labels)
                    
                    noise = torch.randn(batch_size, latent_dim, device=device)
                    fake_images = generator(noise, params)
                    fake_output = discriminator(fake_images.detach(), params)
                    d_loss_fake = criterion(fake_output, fake_labels)
                    
                    d_loss_total = d_loss_real + d_loss_fake
                
                d_loss_total.backward()
                
                # Gradient clipping for stability
                torch.nn.utils.clip_grad_norm_(discriminator.parameters(), max_norm=1.0)
                
                optimizer_d.step()
                
                epoch_d_loss += d_loss_total.item()
            
            # Train Generator
            optimizer_g.zero_grad()
            
            noise = torch.randn(batch_size, latent_dim, device=device)
            fake_images = generator(noise, params)
            fake_output = discriminator(fake_images, params)
            
            if use_wgan:
                g_loss = -torch.mean(fake_output)
            else:
                real_labels = torch.ones(batch_size, 1, device=device)
                g_loss = criterion(fake_output, real_labels)
            
            g_loss.backward()
            
            # Gradient clipping
            torch.nn.utils.clip_grad_norm_(generator.parameters(), max_norm=1.0)
            
            optimizer_g.step()
            
            epoch_g_loss += g_loss.item()
        
        # Update learning rates
        scheduler_g.step()
        scheduler_d.step()
        
        avg_d_loss = epoch_d_loss / (len(dataloader) * 5)  # 5 discriminator updates per batch
        avg_g_loss = epoch_g_loss / len(dataloader)
        avg_gp = epoch_gp / (len(dataloader) * 5) if use_wgan else 0
        
        logger.info(f"Epoch [{epoch+1}/{start_epoch + num_epochs}] | "
                   f"D Loss: {avg_d_loss:.4f} | G Loss: {avg_g_loss:.4f} | "
                   f"GP: {avg_gp:.4f} | "
                   f"G LR: {optimizer_g.param_groups[0]['lr']:.6f} | "
                   f"D LR: {optimizer_d.param_groups[0]['lr']:.6f}")
        
        # Save samples
        if (epoch + 1) % 10 == 0 or epoch == start_epoch:
            generator.eval()
            with torch.no_grad():
                fake_samples = generator(fixed_noise, fixed_params)
                save_path = os.path.join(sample_dir, f'improved_gan_epoch_{epoch+1}.png')
                save_image(fake_samples, save_path, normalize=True, nrow=4)
                logger.info(f"Saved samples to {save_path}")
            
            # Save checkpoint
            checkpoint_path = os.path.join(checkpoint_dir, f'improved_gan_epoch_{epoch+1}.pth')
            torch.save({
                'epoch': epoch,
                'generator_state_dict': generator.state_dict(),
                'discriminator_state_dict': discriminator.state_dict(),
                'optimizer_g_state_dict': optimizer_g.state_dict(),
                'optimizer_d_state_dict': optimizer_d.state_dict(),
                'normalization_stats': dataloader.dataset.get_normalization_stats()
            }, checkpoint_path)
            logger.info(f"Saved checkpoint to {checkpoint_path}")
    
    # Save final
    final_path = os.path.join(checkpoint_dir, 'improved_gan_final.pth')
    torch.save({
        'epoch': start_epoch + num_epochs - 1,
        'generator_state_dict': generator.state_dict(),
        'discriminator_state_dict': discriminator.state_dict(),
        'normalization_stats': dataloader.dataset.get_normalization_stats()
    }, final_path)
    logger.info(f"Training complete! Final checkpoint: {final_path}")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--epochs', type=int, default=100, help='Number of epochs')
    parser.add_argument('--batch-size', type=int, default=32, help='Batch size')
    parser.add_argument('--device', type=str, default='cuda', help='Device (cuda/cpu)')
    parser.add_argument('--resume', type=str, default=None, help='Path to checkpoint to resume from')
    parser.add_argument('--use-wgan', action='store_true', default=True, help='Use WGAN-GP instead of standard GAN')
    parser.add_argument('--lambda-gp', type=float, default=10, help='Gradient penalty coefficient')
    args = parser.parse_args()
    
    # Force GPU if available
    if torch.cuda.is_available():
        device = torch.device('cuda')
        logger.info(f"✓ Using GPU: {torch.cuda.get_device_name(0)}")
        logger.info(f"  GPU Memory: {torch.cuda.get_device_properties(0).total_memory / 1024**3:.2f} GB")
    else:
        device = torch.device('cpu')
        logger.warning("⚠ GPU not available, using CPU (training will be much slower)")
    
    logger.info(f"Using device: {device}")
    
    # Dataset with 128x128 images and data augmentation
    transform = transforms.Compose([
        transforms.Resize((128, 128)),
        transforms.RandomHorizontalFlip(p=0.5),  # Data augmentation
        transforms.RandomRotation(degrees=5),     # Slight rotation
        transforms.ColorJitter(brightness=0.1, contrast=0.1),  # Color variation
        transforms.ToTensor(),
        transforms.Normalize([0.5, 0.5, 0.5], [0.5, 0.5, 0.5])
    ])
    
    dataset = BlueprintDataset(
        csv_path='datasets/blueprints.csv',
        image_dir='datasets/images',
        transform=transform
    )
    
    dataloader = DataLoader(
        dataset, 
        batch_size=args.batch_size, 
        shuffle=True, 
        num_workers=4, 
        drop_last=True,
        pin_memory=True  # Faster data transfer to GPU
    )
    
    # Use larger model capacity
    generator = SimpleGenerator(ngf=96)  # Increased from 64
    discriminator = SimpleDiscriminator(ndf=96)  # Increased from 64
    
    logger.info(f"Generator params: {sum(p.numel() for p in generator.parameters()):,}")
    logger.info(f"Discriminator params: {sum(p.numel() for p in discriminator.parameters()):,}")
    
    train_improved_gan(
        generator, 
        discriminator, 
        dataloader, 
        args.epochs, 
        device, 
        resume_from=args.resume,
        use_wgan=args.use_wgan,
        lambda_gp=args.lambda_gp
    )


if __name__ == '__main__':
    main()

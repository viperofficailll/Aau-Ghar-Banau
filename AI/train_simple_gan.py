#!/usr/bin/env python3
"""
Training script for simple GAN (128x128, no complex losses).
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


def train_simple_gan(generator, discriminator, dataloader, num_epochs, device, 
                     checkpoint_dir='checkpoints', sample_dir='samples', latent_dim=100,
                     resume_from=None, start_epoch=0):
    """Train simple GAN."""
    os.makedirs(checkpoint_dir, exist_ok=True)
    os.makedirs(sample_dir, exist_ok=True)
    
    generator.to(device)
    discriminator.to(device)
    
    criterion = nn.BCELoss()
    optimizer_g = optim.Adam(generator.parameters(), lr=0.0002, betas=(0.5, 0.999))
    optimizer_d = optim.Adam(discriminator.parameters(), lr=0.0002, betas=(0.5, 0.999))
    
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
    
    logger.info(f"Starting training from epoch {start_epoch} to {start_epoch + num_epochs}")
    
    for epoch in range(start_epoch, start_epoch + num_epochs):
        generator.train()
        discriminator.train()
        
        epoch_d_loss = 0.0
        epoch_g_loss = 0.0
        
        for i, (real_images, params) in enumerate(dataloader):
            batch_size = real_images.size(0)
            real_images = real_images.to(device)
            params = params.to(device)
            
            real_labels = torch.ones(batch_size, 1, device=device)
            fake_labels = torch.zeros(batch_size, 1, device=device)
            
            # Train Discriminator
            optimizer_d.zero_grad()
            
            real_output = discriminator(real_images, params)
            d_loss_real = criterion(real_output, real_labels)
            
            noise = torch.randn(batch_size, latent_dim, device=device)
            fake_images = generator(noise, params)
            fake_output = discriminator(fake_images.detach(), params)
            d_loss_fake = criterion(fake_output, fake_labels)
            
            d_loss = d_loss_real + d_loss_fake
            d_loss.backward()
            optimizer_d.step()
            
            # Train Generator
            optimizer_g.zero_grad()
            fake_output = discriminator(fake_images, params)
            g_loss = criterion(fake_output, real_labels)
            g_loss.backward()
            optimizer_g.step()
            
            epoch_d_loss += d_loss.item()
            epoch_g_loss += g_loss.item()
        
        avg_d_loss = epoch_d_loss / len(dataloader)
        avg_g_loss = epoch_g_loss / len(dataloader)
        
        logger.info(f"Epoch [{epoch+1}/{start_epoch + num_epochs}] | D Loss: {avg_d_loss:.4f} | G Loss: {avg_g_loss:.4f}")
        
        # Save samples
        if (epoch + 1) % 10 == 0 or epoch == start_epoch:
            generator.eval()
            with torch.no_grad():
                fake_samples = generator(fixed_noise, fixed_params)
                save_path = os.path.join(sample_dir, f'simple_gan_epoch_{epoch+1}.png')
                save_image(fake_samples, save_path, normalize=True, nrow=4)
                logger.info(f"Saved samples to {save_path}")
            
            # Save checkpoint
            checkpoint_path = os.path.join(checkpoint_dir, f'simple_gan_epoch_{epoch+1}.pth')
            torch.save({
                'epoch': epoch,
                'generator_state_dict': generator.state_dict(),
                'discriminator_state_dict': discriminator.state_dict(),
                'normalization_stats': dataloader.dataset.get_normalization_stats()
            }, checkpoint_path)
            logger.info(f"Saved checkpoint to {checkpoint_path}")
    
    # Save final
    final_path = os.path.join(checkpoint_dir, 'simple_gan_final.pth')
    torch.save({
        'epoch': start_epoch + num_epochs - 1,
        'generator_state_dict': generator.state_dict(),
        'discriminator_state_dict': discriminator.state_dict(),
        'normalization_stats': dataloader.dataset.get_normalization_stats()
    }, final_path)
    logger.info(f"Training complete! Final checkpoint: {final_path}")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--epochs', type=int, default=50)
    parser.add_argument('--batch-size', type=int, default=32)
    parser.add_argument('--device', type=str, default='cuda')
    parser.add_argument('--resume', type=str, default=None, help='Path to checkpoint to resume from')
    args = parser.parse_args()
    
    device = torch.device(args.device if torch.cuda.is_available() else 'cpu')
    logger.info(f"Using device: {device}")
    
    # Dataset with 128x128 images
    transform = transforms.Compose([
        transforms.Resize((128, 128)),
        transforms.ToTensor(),
        transforms.Normalize([0.5, 0.5, 0.5], [0.5, 0.5, 0.5])
    ])
    
    dataset = BlueprintDataset(
        csv_path='datasets/blueprints.csv',
        image_dir='datasets/images',
        transform=transform
    )
    
    dataloader = DataLoader(dataset, batch_size=args.batch_size, shuffle=True, num_workers=4, drop_last=True)
    
    generator = SimpleGenerator()
    discriminator = SimpleDiscriminator()
    
    logger.info(f"Generator params: {sum(p.numel() for p in generator.parameters()):,}")
    logger.info(f"Discriminator params: {sum(p.numel() for p in discriminator.parameters()):,}")
    
    train_simple_gan(generator, discriminator, dataloader, args.epochs, device, resume_from=args.resume)


if __name__ == '__main__':
    main()

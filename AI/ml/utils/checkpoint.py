import os
import glob
import torch
from datetime import datetime


class CheckpointManager:
    """Manager for saving and loading model checkpoints."""
    
    def __init__(self, checkpoint_dir='../checkpoints'):
        """
        Initialize the CheckpointManager.
        
        Args:
            checkpoint_dir: Directory to store checkpoints
        """
        self.checkpoint_dir = checkpoint_dir
        os.makedirs(checkpoint_dir, exist_ok=True)
    
    def save_checkpoint(self, generator, discriminator, epoch, normalization_stats, 
                       optimizer_g=None, optimizer_d=None, use_timestamp=True):
        """
        Save a checkpoint with timestamp-based naming.
        
        Args:
            generator: Generator model
            discriminator: Discriminator model
            epoch: Current epoch number
            normalization_stats: Dictionary of normalization statistics
            optimizer_g: Generator optimizer (optional)
            optimizer_d: Discriminator optimizer (optional)
            use_timestamp: Whether to use timestamp in filename
        
        Returns:
            Path to saved checkpoint
        """
        checkpoint = {
            'epoch': epoch,
            'generator_state_dict': generator.state_dict(),
            'discriminator_state_dict': discriminator.state_dict(),
            'normalization_stats': normalization_stats
        }
        
        if optimizer_g is not None:
            checkpoint['optimizer_g_state_dict'] = optimizer_g.state_dict()
        
        if optimizer_d is not None:
            checkpoint['optimizer_d_state_dict'] = optimizer_d.state_dict()
        
        # Generate filename with timestamp
        if use_timestamp:
            timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
            filename = f'checkpoint_epoch_{epoch}_{timestamp}.pth'
        else:
            filename = f'checkpoint_epoch_{epoch}.pth'
        
        checkpoint_path = os.path.join(self.checkpoint_dir, filename)
        
        try:
            torch.save(checkpoint, checkpoint_path)
            print(f"Checkpoint saved: {checkpoint_path}")
            return checkpoint_path
        except Exception as e:
            print(f"Error saving checkpoint: {e}")
            return None

    
    def load_checkpoint(self, checkpoint_path, device='cpu'):
        """
        Load a specific checkpoint.
        
        Args:
            checkpoint_path: Path to the checkpoint file
            device: Device to load the checkpoint on
        
        Returns:
            Dictionary containing checkpoint data, or None if failed
        """
        if not os.path.exists(checkpoint_path):
            print(f"Checkpoint not found: {checkpoint_path}")
            return None
        
        try:
            checkpoint = torch.load(checkpoint_path, map_location=device, weights_only=False)
            print(f"Checkpoint loaded: {checkpoint_path}")
            return checkpoint
        except Exception as e:
            print(f"Error loading checkpoint (possibly corrupted): {e}")
            return None
    
    def load_latest_checkpoint(self, device='cpu'):
        """
        Find and load the most recent checkpoint.
        
        Args:
            device: Device to load the checkpoint on
        
        Returns:
            Dictionary containing checkpoint data, or None if no checkpoints found
        """
        # Find all checkpoint files
        checkpoint_files = glob.glob(os.path.join(self.checkpoint_dir, 'checkpoint_*.pth'))
        
        if not checkpoint_files:
            print(f"No checkpoints found in {self.checkpoint_dir}")
            return None
        
        # Sort by modification time (most recent first)
        checkpoint_files.sort(key=os.path.getmtime, reverse=True)
        latest_checkpoint = checkpoint_files[0]
        
        print(f"Loading latest checkpoint: {latest_checkpoint}")
        return self.load_checkpoint(latest_checkpoint, device)
    
    def list_checkpoints(self):
        """
        List all available checkpoints.
        
        Returns:
            List of checkpoint file paths sorted by modification time (newest first)
        """
        checkpoint_files = glob.glob(os.path.join(self.checkpoint_dir, 'checkpoint_*.pth'))
        checkpoint_files.sort(key=os.path.getmtime, reverse=True)
        return checkpoint_files
    
    def delete_old_checkpoints(self, keep_last_n=5):
        """
        Delete old checkpoints, keeping only the most recent N.
        
        Args:
            keep_last_n: Number of recent checkpoints to keep
        """
        checkpoints = self.list_checkpoints()
        
        if len(checkpoints) <= keep_last_n:
            print(f"Only {len(checkpoints)} checkpoints found, nothing to delete")
            return
        
        checkpoints_to_delete = checkpoints[keep_last_n:]
        
        for checkpoint_path in checkpoints_to_delete:
            try:
                os.remove(checkpoint_path)
                print(f"Deleted old checkpoint: {checkpoint_path}")
            except Exception as e:
                print(f"Error deleting checkpoint {checkpoint_path}: {e}")

import os
import logging


class Config:
    """Backend configuration with environment variable support."""
    
    # Flask settings
    FLASK_HOST = os.getenv('FLASK_HOST', '0.0.0.0')
    FLASK_PORT = int(os.getenv('FLASK_PORT', 5000))
    FLASK_DEBUG = os.getenv('FLASK_DEBUG', 'False').lower() == 'true'
    
    # Model settings
    CHECKPOINT_DIR = os.getenv('CHECKPOINT_DIR', os.path.join('..', 'checkpoints'))
    MODEL_DEVICE = os.getenv('MODEL_DEVICE', 'cuda')  # cuda or cpu
    LATENT_DIM = int(os.getenv('LATENT_DIM', 100))
    
    # CORS settings
    FRONTEND_URL = os.getenv('FRONTEND_URL', 'http://localhost:5173')
    
    @staticmethod
    def validate():
        """Validate configuration and log warnings for missing values."""
        logger = logging.getLogger(__name__)
        
        if not os.path.exists(Config.CHECKPOINT_DIR):
            logger.warning(f"Checkpoint directory not found: {Config.CHECKPOINT_DIR}")
        
        if Config.MODEL_DEVICE == 'cuda':
            import torch
            if not torch.cuda.is_available():
                logger.warning("CUDA requested but not available, falling back to CPU")
                Config.MODEL_DEVICE = 'cpu'
        
        logger.info(f"Configuration loaded:")
        logger.info(f"  Host: {Config.FLASK_HOST}:{Config.FLASK_PORT}")
        logger.info(f"  Device: {Config.MODEL_DEVICE}")
        logger.info(f"  Checkpoint dir: {Config.CHECKPOINT_DIR}")
        logger.info(f"  Frontend URL: {Config.FRONTEND_URL}")

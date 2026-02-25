import os
import logging


class MLConfig:
    """ML training configuration with environment variable support."""
    
    # Training hyperparameters
    BATCH_SIZE = int(os.getenv('BATCH_SIZE', 64))
    NUM_EPOCHS = int(os.getenv('NUM_EPOCHS', 100))
    LEARNING_RATE = float(os.getenv('LEARNING_RATE', 0.0002))
    BETA1 = float(os.getenv('BETA1', 0.5))
    BETA2 = float(os.getenv('BETA2', 0.999))
    
    # Model architecture
    LATENT_DIM = int(os.getenv('LATENT_DIM', 100))
    PARAM_DIM = int(os.getenv('PARAM_DIM', 4))
    NGF = int(os.getenv('NGF', 64))  # Generator filters
    NDF = int(os.getenv('NDF', 64))  # Discriminator filters
    
    # Data paths
    DATASET_CSV = os.getenv('DATASET_CSV', 'datasets/blueprints.csv')
    IMAGE_DIR = os.getenv('IMAGE_DIR', 'datasets/images')
    CHECKPOINT_DIR = os.getenv('CHECKPOINT_DIR', 'checkpoints')
    SAMPLE_DIR = os.getenv('SAMPLE_DIR', 'samples')
    
    # Training settings
    DEVICE = os.getenv('DEVICE', 'cuda')  # cuda or cpu
    NUM_WORKERS = int(os.getenv('NUM_WORKERS', 4))
    SAVE_INTERVAL = int(os.getenv('SAVE_INTERVAL', 10))
    
    @staticmethod
    def validate():
        """Validate configuration and log warnings."""
        logger = logging.getLogger(__name__)
        
        if not os.path.exists(MLConfig.DATASET_CSV):
            logger.warning(f"Dataset CSV not found: {MLConfig.DATASET_CSV}")
        
        if not os.path.exists(MLConfig.IMAGE_DIR):
            logger.warning(f"Image directory not found: {MLConfig.IMAGE_DIR}")
        
        if MLConfig.DEVICE == 'cuda':
            import torch
            if not torch.cuda.is_available():
                logger.warning("CUDA requested but not available, falling back to CPU")
                MLConfig.DEVICE = 'cpu'
        
        logger.info("ML Configuration:")
        logger.info(f"  Batch size: {MLConfig.BATCH_SIZE}")
        logger.info(f"  Epochs: {MLConfig.NUM_EPOCHS}")
        logger.info(f"  Learning rate: {MLConfig.LEARNING_RATE}")
        logger.info(f"  Device: {MLConfig.DEVICE}")
        logger.info(f"  Dataset CSV: {MLConfig.DATASET_CSV}")
        logger.info(f"  Image dir: {MLConfig.IMAGE_DIR}")

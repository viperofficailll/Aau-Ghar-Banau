import torch
import numpy as np
from PIL import Image
import base64
from io import BytesIO


def tensor_to_image(tensor):
    """
    Convert a tensor in [-1, 1] range to a PIL Image.
    
    Args:
        tensor: Tensor of shape (C, H, W) or (B, C, H, W) in range [-1, 1]
    
    Returns:
        PIL Image or list of PIL Images
    """
    # Handle batch dimension
    if tensor.dim() == 4:
        # Multiple images
        return [tensor_to_image(t) for t in tensor]
    
    # Single image: (C, H, W)
    # Denormalize from [-1, 1] to [0, 1]
    tensor = (tensor + 1) / 2.0
    
    # Clamp to [0, 1]
    tensor = torch.clamp(tensor, 0, 1)
    
    # Convert to numpy array (H, W, C)
    np_image = tensor.cpu().detach().numpy()
    np_image = np.transpose(np_image, (1, 2, 0))
    
    # Convert to uint8 [0, 255]
    np_image = (np_image * 255).astype(np.uint8)
    
    # Convert to PIL Image
    image = Image.fromarray(np_image)
    
    return image


def image_to_base64(image, format='PNG'):
    """
    Encode a PIL Image as base64 string.
    
    Args:
        image: PIL Image
        format: Image format (default: PNG)
    
    Returns:
        Base64-encoded string
    """
    buffered = BytesIO()
    image.save(buffered, format=format)
    img_bytes = buffered.getvalue()
    img_base64 = base64.b64encode(img_bytes).decode('utf-8')
    return img_base64


def base64_to_image(base64_str):
    """
    Decode a base64 string to a PIL Image.
    
    Args:
        base64_str: Base64-encoded image string
    
    Returns:
        PIL Image
    """
    img_bytes = base64.b64decode(base64_str)
    buffered = BytesIO(img_bytes)
    image = Image.open(buffered)
    return image


def normalize_parameters(params, normalization_stats):
    """
    Normalize parameters using stored statistics.
    
    Args:
        params: Dictionary with keys 'SquareFeet', 'Beds', 'Baths', 'Garages'
        normalization_stats: Dictionary with normalization statistics
    
    Returns:
        Numpy array of normalized parameters
    """
    # Z-score normalization for SquareFeet
    sqft_norm = (params['SquareFeet'] - normalization_stats['sqft_mean']) / normalization_stats['sqft_std']
    
    # Min-max normalization for Beds, Baths, Garages
    beds_norm = (params['Beds'] - normalization_stats['beds_min']) / \
                (normalization_stats['beds_max'] - normalization_stats['beds_min'])
    
    baths_norm = (params['Baths'] - normalization_stats['baths_min']) / \
                 (normalization_stats['baths_max'] - normalization_stats['baths_min'])
    
    garages_norm = (params['Garages'] - normalization_stats['garages_min']) / \
                   (normalization_stats['garages_max'] - normalization_stats['garages_min'])
    
    return np.array([sqft_norm, beds_norm, baths_norm, garages_norm], dtype=np.float32)

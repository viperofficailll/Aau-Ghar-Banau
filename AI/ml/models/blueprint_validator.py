import torch
import torch.nn as nn
import numpy as np
from PIL import Image


class BlueprintValidator:
    """
    Validates if an image is a blueprint using heuristics.
    Blueprints typically have:
    - High brightness (mostly white/light background)
    - High contrast (dark lines on light background)
    - Geometric patterns (straight lines, rectangles)
    - Low color saturation (mostly grayscale)
    """
    
    @staticmethod
    def validate(image: Image.Image) -> tuple[bool, str, float]:
        """
        Validate if image is a blueprint.
        
        Returns:
            tuple: (is_valid, message, confidence_score)
        """
        # Resize very large images for consistent edge detection
        max_size = 1024
        if max(image.size) > max_size:
            ratio = max_size / max(image.size)
            new_size = (int(image.size[0] * ratio), int(image.size[1] * ratio))
            image = image.resize(new_size, Image.Resampling.LANCZOS)
        
        # Convert to numpy array
        img_array = np.array(image.convert('RGB'))
        
        # Calculate metrics
        mean_brightness = np.mean(img_array)
        std_brightness = np.std(img_array)
        
        # Convert to grayscale for saturation check
        gray = np.array(image.convert('L'))
        color_diff = np.mean(np.abs(img_array - gray[:,:,np.newaxis]))
        
        # Check for edges (blueprints have many straight lines)
        edges = np.abs(np.diff(gray, axis=0)).sum() + np.abs(np.diff(gray, axis=1)).sum()
        edge_density = edges / (gray.shape[0] * gray.shape[1])
        
        # Validation criteria (more lenient)
        checks = {
            'brightness': mean_brightness > 150,  # Should be light
            'contrast': std_brightness > 25,      # Should have contrast (lowered from 30)
            'low_saturation': color_diff < 35,    # Should be mostly grayscale (increased from 30)
            'has_edges': edge_density > 15        # Should have lines/edges (lowered from 20)
        }
        
        passed_checks = sum(checks.values())
        confidence = passed_checks / len(checks)
        
        # Detailed feedback
        if not checks['brightness']:
            return False, "Image is too dark. Blueprints are typically light-colored technical drawings.", confidence
        
        if not checks['contrast']:
            return False, "Image lacks contrast. Blueprints have dark lines on light backgrounds.", confidence
        
        if not checks['low_saturation']:
            return False, "Image is too colorful. Blueprints are typically grayscale or monochrome.", confidence
        
        if not checks['has_edges']:
            return False, "Image lacks geometric patterns. Blueprints contain architectural lines and shapes.", confidence
        
        # All checks passed
        if confidence >= 0.75:
            return True, "Image appears to be a valid blueprint.", confidence
        else:
            return False, "Image does not appear to be a blueprint. Please upload a house floor plan or architectural drawing.", confidence
    
    @staticmethod
    def get_validation_details(image: Image.Image) -> dict:
        """Get detailed validation metrics for debugging."""
        # Resize very large images for consistent edge detection
        max_size = 1024
        if max(image.size) > max_size:
            ratio = max_size / max(image.size)
            new_size = (int(image.size[0] * ratio), int(image.size[1] * ratio))
            image = image.resize(new_size, Image.Resampling.LANCZOS)
        
        img_array = np.array(image.convert('RGB'))
        gray = np.array(image.convert('L'))
        
        mean_brightness = np.mean(img_array)
        std_brightness = np.std(img_array)
        color_diff = np.mean(np.abs(img_array - gray[:,:,np.newaxis]))
        edges = np.abs(np.diff(gray, axis=0)).sum() + np.abs(np.diff(gray, axis=1)).sum()
        edge_density = edges / (gray.shape[0] * gray.shape[1])
        
        return {
            'mean_brightness': float(mean_brightness),
            'std_brightness': float(std_brightness),
            'color_saturation': float(color_diff),
            'edge_density': float(edge_density),
            'is_light': mean_brightness > 150,
            'has_contrast': std_brightness > 25,
            'is_grayscale': color_diff < 35,
            'has_edges': edge_density > 15
        }

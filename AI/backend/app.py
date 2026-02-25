import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))

import logging
import time
import traceback
import torch
import numpy as np
from PIL import Image
import io
import base64
from flask import Flask, request, jsonify
from torchvision import transforms

from config import Config
from ml.models.simple_gan import SimpleGenerator
from ml.models.classifier import BlueprintClassifier
from ml.models.blueprint_validator import BlueprintValidator
from ml.utils.image_utils import tensor_to_image, image_to_base64, normalize_parameters

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)

# Handle OPTIONS requests for CORS preflight
@app.before_request
def handle_preflight():
    if request.method == 'OPTIONS':
        response = app.make_default_options_response()
        response.headers['Access-Control-Allow-Origin'] = '*'
        response.headers['Access-Control-Allow-Headers'] = 'Content-Type'
        response.headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS'
        return response

# Add CORS headers to all responses
@app.after_request
def add_cors_headers(response):
    response.headers['Access-Control-Allow-Origin'] = '*'
    response.headers['Access-Control-Allow-Headers'] = 'Content-Type'
    response.headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS'
    return response

# Global variables
generator = None
classifier = None
normalization_stats = None
classifier_stats = None
device = None
recommender_model = None
recommender_scaler = None
recommender_weights = None
recommender_df = None


def load_models():
    """Load both generator and classifier models."""
    global generator, classifier, normalization_stats, classifier_stats, device
    global recommender_model, recommender_scaler, recommender_weights, recommender_df
    
    try:
        Config.validate()
        device = torch.device(Config.MODEL_DEVICE)
        logger.info(f"Using device: {device}")
        
        # Load classifier
        classifier_path = os.path.join(Config.CHECKPOINT_DIR, 'classifier_best.pth')
        if os.path.exists(classifier_path):
            logger.info(f"Loading classifier from {classifier_path}")
            classifier = BlueprintClassifier()
            checkpoint = torch.load(classifier_path, map_location=device, weights_only=False)
            classifier.load_state_dict(checkpoint['model_state_dict'])
            classifier.to(device)
            classifier.eval()
            classifier_stats = checkpoint.get('target_stats')
            logger.info("Classifier loaded successfully")
            logger.info(f"Classifier stats: {classifier_stats}")
        else:
            logger.warning(f"Classifier not found at {classifier_path}")
        
        # Load simple GAN generator (optional)
        gen_checkpoint_path = os.path.join(Config.CHECKPOINT_DIR, 'simple_gan_final.pth')
        if os.path.exists(gen_checkpoint_path):
            logger.info(f"Loading simple GAN from {gen_checkpoint_path}")
            gen_checkpoint = torch.load(gen_checkpoint_path, map_location=device, weights_only=False)
            normalization_stats = gen_checkpoint.get('normalization_stats')
            if normalization_stats:
                generator = SimpleGenerator(latent_dim=Config.LATENT_DIM, param_dim=4)
                generator.load_state_dict(gen_checkpoint['generator_state_dict'])
                generator.to(device)
                generator.eval()
                logger.info("Simple GAN generator loaded successfully")
        else:
            logger.warning(f"Simple GAN checkpoint not found at {gen_checkpoint_path}")
        
        # Load KNN recommender model
        try:
            import joblib
            import pandas as pd
            from sklearn.preprocessing import StandardScaler
            
            # Paths relative to backend directory
            recommender_model_path = os.path.join('..', 'checkpoints', 'house_model.pkl')
            recommender_scaler_path = os.path.join('..', 'checkpoints', 'scaler.pkl')
            recommender_weights_path = os.path.join('..', 'checkpoints', 'weights.pkl')
            recommender_data_path = os.path.join('..', 'datasets', 'houses_cleaned.csv')
            
            if all(os.path.exists(p) for p in [recommender_model_path, recommender_scaler_path, 
                                                recommender_weights_path, recommender_data_path]):
                logger.info("Loading KNN recommender model")
                recommender_model = joblib.load(recommender_model_path)
                recommender_scaler = joblib.load(recommender_scaler_path)
                recommender_weights = joblib.load(recommender_weights_path)
                recommender_df = pd.read_csv(recommender_data_path)
                logger.info(f"KNN recommender loaded successfully with {len(recommender_df)} blueprints")
            else:
                logger.warning("KNN recommender files not found")
        except Exception as e:
            logger.warning(f"Could not load KNN recommender: {e}")
        
    except Exception as e:
        logger.error(f"Error loading models: {e}")
        logger.error(traceback.format_exc())


@app.errorhandler(400)
def bad_request(error):
    """Handle 400 errors."""
    return jsonify({'error': 'Bad request', 'message': str(error)}), 400


@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors."""
    logger.error(f"Internal error: {error}")
    logger.error(traceback.format_exc())
    return jsonify({'error': 'Internal server error', 'message': str(error)}), 500


@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint."""
    try:
        status = {
            'classifier': 'ready' if classifier is not None else 'not_loaded',
            'generator': 'ready' if generator is not None else 'not_loaded',
            'recommender': 'ready' if recommender_model is not None else 'not_loaded',
            'device': str(device) if device else 'unknown'
        }
        return jsonify(status), 200
    except Exception as e:
        logger.error(f"Health check failed: {e}")
        return jsonify({'status': 'error', 'message': str(e)}), 500


@app.route('/api/classify', methods=['POST'])
def classify():
    """Classify blueprint image to predict house features."""
    start_time = time.time()
    
    try:
        if classifier is None or classifier_stats is None:
            return jsonify({'error': 'Classifier not loaded'}), 500
        
        # Get image from request
        if 'image' not in request.files:
            return jsonify({'error': 'No image provided'}), 400
        
        image_file = request.files['image']
        image = Image.open(image_file.stream).convert('RGB')
        
        logger.info(f"Received image for classification: {image.size}")
        
        # Validate if image is a blueprint
        is_valid, message, confidence = BlueprintValidator.validate(image)
        
        if not is_valid:
            logger.warning(f"Invalid blueprint: {message} (confidence: {confidence:.2f})")
            return jsonify({
                'error': 'Invalid image type',
                'message': message,
                'validation_confidence': round(confidence, 2)
            }), 400
        
        logger.info(f"Blueprint validation passed (confidence: {confidence:.2f})")
        
        # Preprocess image
        transform = transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], 
                               std=[0.229, 0.224, 0.225])
        ])
        
        image_tensor = transform(image).unsqueeze(0).to(device)
        
        # Run inference
        with torch.no_grad():
            predictions = classifier(image_tensor)
        
        # Denormalize predictions
        pred_np = predictions.cpu().numpy()[0]
        
        sqft = pred_np[0] * classifier_stats['sqft_std'] + classifier_stats['sqft_mean']
        beds = pred_np[1] * classifier_stats['beds_std'] + classifier_stats['beds_mean']
        baths = pred_np[2] * classifier_stats['baths_std'] + classifier_stats['baths_mean']
        garages = pred_np[3] * classifier_stats['garages_std'] + classifier_stats['garages_mean']
        
        # Sanity check: if predictions are way out of reasonable range, reject
        if sqft < 200 or sqft > 15000 or beds < 0 or beds > 15 or baths < 0 or baths > 15 or garages < 0 or garages > 10:
            return jsonify({
                'error': 'Invalid predictions',
                'message': 'The model produced unrealistic predictions. Please ensure you uploaded a valid house blueprint.'
            }), 400
        
        # Round appropriately
        sqft = max(0, round(sqft))
        beds = max(0, round(beds))
        baths = max(0, round(baths * 2) / 2)  # Round to nearest 0.5
        garages = max(0, round(garages))
        
        response_time = time.time() - start_time
        logger.info(f"Classification completed in {response_time:.3f}s")
        logger.info(f"Predictions: SquareFeet={sqft}, Beds={beds}, Baths={baths}, Garages={garages}")
        
        return jsonify({
            'predictions': {
                'SquareFeet': int(sqft),
                'Beds': int(beds),
                'Baths': float(baths),
                'Garages': int(garages)
            },
            'processing_time': round(response_time, 3),
            'validation_confidence': round(confidence, 2)
        }), 200
        
    except Exception as e:
        logger.error(f"Classification failed: {e}")
        logger.error(traceback.format_exc())
        return jsonify({'error': 'Classification failed', 'message': str(e)}), 500


@app.route('/api/generate', methods=['POST'])
def generate():
    """Generate blueprint from parameters."""
    start_time = time.time()
    
    try:
        if generator is None or normalization_stats is None:
            return jsonify({'error': 'Generator not loaded'}), 500
        
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400
        
        # Validate parameters
        required_params = ['SquareFeet', 'Beds', 'Baths', 'Garages']
        for param in required_params:
            if param not in data:
                return jsonify({'error': f'Missing parameter: {param}'}), 400
            
            try:
                value = float(data[param])
                if value <= 0:
                    return jsonify({'error': f'{param} must be positive'}), 400
                data[param] = value
            except (ValueError, TypeError):
                return jsonify({'error': f'{param} must be a number'}), 400
        
        logger.info(f"Generate request: {data}")
        
        # Normalize parameters
        normalized_params = normalize_parameters(data, normalization_stats)
        params_tensor = torch.from_numpy(normalized_params).unsqueeze(0).to(device)
        
        # Generate latent vector
        noise = torch.randn(1, Config.LATENT_DIM, device=device)
        
        # Run inference
        with torch.no_grad():
            generated_image_tensor = generator(noise, params_tensor)
        
        # Convert to PIL Image
        pil_image = tensor_to_image(generated_image_tensor[0])
        
        # Encode as base64
        base64_image = image_to_base64(pil_image)
        
        response_time = time.time() - start_time
        logger.info(f"Generated blueprint in {response_time:.3f}s")
        
        return jsonify({
            'image': base64_image,
            'parameters': data
        }), 200
        
    except Exception as e:
        logger.error(f"Generation failed: {e}")
        logger.error(traceback.format_exc())
        return jsonify({'error': 'Generation failed', 'message': str(e)}), 500


@app.route('/api/recommend', methods=['POST'])
def recommend():
    """Recommend similar blueprints based on specifications."""
    start_time = time.time()
    
    try:
        if recommender_model is None or recommender_scaler is None or recommender_df is None:
            return jsonify({'error': 'Recommender not loaded'}), 500
        
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400
        
        # Validate parameters
        required_params = ['SquareFeet', 'Beds', 'Baths', 'Garages']
        for param in required_params:
            if param not in data:
                return jsonify({'error': f'Missing parameter: {param}'}), 400
            
            try:
                value = float(data[param])
                if value < 0:
                    return jsonify({'error': f'{param} must be non-negative'}), 400
                data[param] = value
            except (ValueError, TypeError):
                return jsonify({'error': f'{param} must be a number'}), 400
        
        logger.info(f"Recommend request: {data}")
        
        # Prepare input
        import numpy as np
        input_data = np.array([[data['SquareFeet'], data['Beds'], data['Baths'], data['Garages']]])
        input_scaled = recommender_scaler.transform(input_data)
        input_weighted = input_scaled * recommender_weights
        
        # Get top 6 recommendations
        limit = min(6, len(recommender_df))
        distances, indices = recommender_model.kneighbors(input_weighted, n_neighbors=limit)
        
        # Build results
        recommendations = []
        for i, idx in enumerate(indices[0]):
            house = recommender_df.iloc[idx]
            # Calculate match score (0-100) - adjusted for StandardScaler
            # Distance is now in standard deviations, so we scale differently
            match_score = max(0, 100 - (distances[0][i] * 10))
            
            # Read and encode image
            image_path = house['ImagePath']
            # Adjust path to point to datasets/images
            full_path = os.path.join('..', 'datasets', image_path)
            
            try:
                pil_image = Image.open(full_path).convert('RGB')
                base64_image = image_to_base64(pil_image)
            except Exception as img_error:
                logger.warning(f"Could not load image {full_path}: {img_error}")
                base64_image = None
            
            recommendations.append({
                'SquareFeet': int(house['SquareFeet']),
                'Beds': int(house['Beds']),
                'Baths': float(house['Baths']),
                'Garages': int(house['Garages']),
                'image': base64_image,
                'match_score': round(match_score, 1)
            })
        
        response_time = time.time() - start_time
        logger.info(f"Recommendations generated in {response_time:.3f}s")
        
        return jsonify({
            'recommendations': recommendations,
            'processing_time': round(response_time, 3)
        }), 200
        
    except Exception as e:
        logger.error(f"Recommendation failed: {e}")
        logger.error(traceback.format_exc())
        return jsonify({'error': 'Recommendation failed', 'message': str(e)}), 500


if __name__ == '__main__':
    # Load models before starting server
    load_models()
    
    # Start Flask server
    logger.info(f"Starting server on {Config.FLASK_HOST}:{Config.FLASK_PORT}")
    app.run(host=Config.FLASK_HOST, port=Config.FLASK_PORT, debug=Config.FLASK_DEBUG)

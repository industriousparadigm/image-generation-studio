#!/usr/bin/env python3
from flask import Flask, request, jsonify, Response
from flask_cors import CORS
import torch
from diffusers import AutoPipelineForText2Image
from PIL import Image
import io
import base64
import logging
import json
import time
from threading import Thread
import queue

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# Global variables
device = "mps" if torch.backends.mps.is_available() else "cpu"
pipe = None
generation_queue = queue.Queue()
progress_status = {"loading": False, "progress": 0, "message": ""}

logger.info(f"🚀 Using device: {device}")

def load_model():
    """Load SDXL Turbo model"""
    global pipe, progress_status
    try:
        progress_status = {"loading": True, "progress": 10, "message": "Initializing SDXL Turbo..."}
        model_id = "stabilityai/sdxl-turbo"
        
        logger.info(f"📦 Loading {model_id}...")
        progress_status["progress"] = 30
        progress_status["message"] = "Downloading model weights (this may take a few minutes on first run)..."
        
        # Load the model
        pipe = AutoPipelineForText2Image.from_pretrained(
            model_id,
            torch_dtype=torch.float16,
            variant="fp16",
            use_safetensors=True,
        )
        
        progress_status["progress"] = 80
        progress_status["message"] = "Moving model to GPU..."
        
        # Move to device
        pipe = pipe.to(device)
        
        # Enable memory efficient attention
        if device == "mps":
            pipe.enable_attention_slicing()
        
        progress_status["progress"] = 100
        progress_status["message"] = "Model loaded successfully!"
        progress_status["loading"] = False
        
        logger.info("✅ SDXL Turbo loaded successfully!")
        
        # Warm up the model
        logger.info("🔥 Warming up model...")
        with torch.no_grad():
            _ = pipe(
                "warmup",
                num_inference_steps=1,
                guidance_scale=0.0,
                width=512,
                height=512
            ).images[0]
        
        logger.info("✨ Model ready for ultra-fast generation!")
        return True
        
    except Exception as e:
        logger.error(f"❌ Error loading model: {e}")
        progress_status["loading"] = False
        progress_status["message"] = f"Error: {str(e)}"
        return False

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "device": device,
        "model_loaded": pipe is not None,
        "progress": progress_status
    })

@app.route('/progress', methods=['GET'])
def progress():
    """Get model loading progress"""
    def generate():
        while True:
            data = json.dumps(progress_status)
            yield f"data: {data}\n\n"
            time.sleep(0.5)
            if not progress_status["loading"] and progress_status["progress"] == 100:
                break
    
    return Response(generate(), mimetype="text/event-stream")

@app.route('/generate', methods=['POST'])
def generate():
    """Generate image endpoint"""
    try:
        data = request.json
        prompt = data.get('prompt', '')
        negative_prompt = data.get('negative_prompt', '')
        num_inference_steps = data.get('steps', 1)
        width = data.get('width', 512)
        height = data.get('height', 512)
        seed = data.get('seed', None)
        batch_size = data.get('batch_size', 1)
        
        if not prompt:
            return jsonify({"error": "Prompt is required"}), 400
        
        if pipe is None:
            return jsonify({"error": "Model not loaded. Please wait..."}), 503
        
        # Set up generator for reproducibility
        generator = None
        if seed is not None:
            generator = torch.Generator(device=device).manual_seed(seed)
        
        start_time = time.time()
        logger.info(f"🎨 Generating: {prompt[:50]}...")
        
        # Generate image(s)
        with torch.no_grad():
            result = pipe(
                prompt,
                negative_prompt=negative_prompt if negative_prompt else None,
                num_inference_steps=num_inference_steps,
                guidance_scale=0.0,  # SDXL Turbo works best with 0.0
                width=width,
                height=height,
                generator=generator,
                num_images_per_prompt=batch_size
            )
        
        generation_time = time.time() - start_time
        logger.info(f"⚡ Generated in {generation_time:.2f} seconds!")
        
        # Convert images to base64
        images_base64 = []
        for image in result.images:
            img_io = io.BytesIO()
            image.save(img_io, 'PNG')
            img_io.seek(0)
            img_base64 = base64.b64encode(img_io.getvalue()).decode('utf-8')
            images_base64.append(f"data:image/png;base64,{img_base64}")
        
        return jsonify({
            "success": True,
            "images": images_base64,
            "prompt": prompt,
            "generation_time": generation_time,
            "settings": {
                "steps": num_inference_steps,
                "width": width,
                "height": height,
                "seed": seed,
                "batch_size": batch_size
            }
        })
        
    except Exception as e:
        logger.error(f"❌ Error generating image: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/presets', methods=['GET'])
def presets():
    """Get generation presets"""
    return jsonify({
        "presets": [
            {"name": "Ultra Fast", "steps": 1, "width": 512, "height": 512},
            {"name": "Fast", "steps": 2, "width": 512, "height": 512},
            {"name": "Balanced", "steps": 4, "width": 768, "height": 768},
            {"name": "High Quality", "steps": 8, "width": 1024, "height": 1024},
            {"name": "Portrait", "steps": 2, "width": 512, "height": 768},
            {"name": "Landscape", "steps": 2, "width": 768, "height": 512},
            {"name": "Square HD", "steps": 4, "width": 1024, "height": 1024},
        ]
    })

@app.route('/styles', methods=['GET'])
def styles():
    """Get style prompts"""
    return jsonify({
        "styles": [
            {"name": "Photorealistic", "prompt": "photorealistic, 8k uhd, high quality, detailed"},
            {"name": "Anime", "prompt": "anime style, manga, japanese animation"},
            {"name": "Digital Art", "prompt": "digital art, concept art, artstation trending"},
            {"name": "Oil Painting", "prompt": "oil painting, classical art, renaissance style"},
            {"name": "Watercolor", "prompt": "watercolor painting, soft colors, artistic"},
            {"name": "Cyberpunk", "prompt": "cyberpunk, neon lights, futuristic, blade runner style"},
            {"name": "Fantasy", "prompt": "fantasy art, magical, ethereal, dungeons and dragons style"},
            {"name": "Minimalist", "prompt": "minimalist, simple, clean design, modern"},
        ]
    })

if __name__ == '__main__':
    logger.info("🎨 SDXL Turbo Image Generator Starting...")
    logger.info("⚡ Optimized for Apple Silicon M1")
    
    # Start model loading in background
    def load_model_async():
        load_model()
    
    thread = Thread(target=load_model_async)
    thread.daemon = True
    thread.start()
    
    # Start server
    app.run(host='0.0.0.0', port=8001, debug=False)
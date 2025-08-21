# 🎨 SDXL Turbo Image Generation Studio

A lightning-fast, local AI image generation application featuring SDXL Turbo, optimized for Apple Silicon Macs. Generate stunning images in 3-5 seconds with a beautiful, animated React interface.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Python](https://img.shields.io/badge/python-3.9%2B-blue)
![Node](https://img.shields.io/badge/node-16%2B-green)
![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Features

- **⚡ SDXL Turbo Model**: Generate high-quality images in just 3-5 seconds
- **🎯 Apple Silicon Optimized**: Leverages Metal Performance Shaders (MPS) for M1/M2/M3 Macs
- **🌟 Stunning UI**: Modern React interface with smooth animations and glass-morphism effects
- **🎨 Art Styles**: 8 pre-configured styles (Photorealistic, Anime, Cyberpunk, etc.)
- **⚙️ Smart Presets**: From Ultra Fast (1 step) to High Quality (8 steps)
- **📚 Image History**: Track all your creations with reuse functionality
- **🔄 Batch Generation**: Generate up to 4 images simultaneously
- **🌙 Dark Theme**: Beautiful gradient backgrounds with animated effects

## 🚀 Quick Start

### Prerequisites

- macOS with Apple Silicon (M1/M2/M3)
- Python 3.9 or higher
- Node.js 16 or higher
- 32GB RAM recommended (16GB minimum)
- ~7GB free disk space for model download

### Installation

1. **Clone the repository**
   ```bash
   git clone git@github.com:industriousparadigm/image-generation-studio.git
   cd image-generation-studio
   ```

2. **Run the quick start script**
   ```bash
   ./start.sh
   ```

3. **Open your browser**
   Navigate to http://localhost:5173

### First Run

The first time you run the app, it will download the SDXL Turbo model (~6.5GB). This is a one-time download that will be cached for future use.

## 🛠️ Manual Setup

### Backend Setup

```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python app_sdxl_turbo.py
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

## 📖 Usage Guide

### Basic Generation

1. Enter a descriptive prompt in the text area
2. Optionally select an art style to enhance your prompt
3. Click "Generate" or press Enter
4. Wait 3-5 seconds for your image

### Using Art Styles

Select from predefined styles to enhance your prompts:
- **Photorealistic**: Ultra-realistic, 8K quality
- **Anime**: Japanese animation style
- **Digital Art**: Concept art, trending on ArtStation
- **Cyberpunk**: Neon-lit futuristic scenes
- **Fantasy**: Magical, ethereal artwork
- **Oil Painting**: Classical art style
- **Watercolor**: Soft, artistic paintings
- **Minimalist**: Clean, simple designs

### Quality Presets

Choose the right balance between speed and quality:
- **Ultra Fast**: 1 step, 512×512 (fastest, ~3 seconds)
- **Fast**: 2 steps, 512×512
- **Balanced**: 4 steps, 768×768
- **High Quality**: 8 steps, 1024×1024 (best quality, ~10 seconds)

### Advanced Features

- **Negative Prompts**: Specify what to avoid in your images
- **Seed Control**: Use the same seed for reproducible results
- **Batch Generation**: Generate up to 4 variations at once
- **Image History**: Access and reuse previous generations
- **Randomize**: Instantly randomize all settings for creative exploration

## 🎯 Example Prompts

```
"A majestic dragon soaring through clouds at sunset, fantasy art style"
"Cyberpunk city street at night, neon lights reflecting on wet pavement"
"Portrait of a wise wizard, detailed beard, magical aura, oil painting"
"Abstract explosion of colors underwater, high-speed photography"
"Cozy coffee shop interior, warm lighting, watercolor style"
"Futuristic spaceship cockpit with holographic displays"
"Enchanted forest with bioluminescent plants, moonlight"
```

## 🏗️ Project Structure

```
image-generation-studio/
├── backend/
│   ├── app_sdxl_turbo.py    # Main Flask server with SDXL Turbo
│   ├── requirements.txt      # Python dependencies
│   └── venv/                 # Python virtual environment
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Main React component with UI
│   │   └── App.css          # Stunning dark theme styles
│   ├── package.json         # Node dependencies
│   └── vite.config.js       # Vite configuration
├── start.sh                 # Launch script for both servers
├── test_system.sh           # System health check
├── README.md               # This file
└── CLAUDE.md               # AI assistant documentation
```

## 🔧 Configuration

### Ports
- Backend: 8001 (configurable in `app_sdxl_turbo.py`)
- Frontend: 5173 (Vite default)

### Model Cache
Models are cached in `~/.cache/huggingface/hub/`

## 🐛 Troubleshooting

### Model Download Issues
- Ensure stable internet connection
- Check available disk space (~7GB needed)
- Model downloads to `~/.cache/huggingface/hub/`

### Performance Issues
- Close other applications to free RAM
- Start with 512×512 images
- Use fewer inference steps (1-2 for testing)

### Port Conflicts
```bash
# Check if ports are in use
lsof -i :8001
lsof -i :5173

# Kill process if needed
kill -9 <PID>
```

### Backend Not Starting
```bash
# Ensure virtual environment is activated
source backend/venv/bin/activate
# Reinstall dependencies
pip install -r backend/requirements.txt
```

## 🚀 Performance Benchmarks

On M1 Pro with 32GB RAM:
- Model loading: ~10 seconds
- 512×512 image: 3-5 seconds
- 768×768 image: 5-7 seconds
- 1024×1024 image: 8-12 seconds
- Batch of 4 images: ~10-15 seconds
- Memory usage: ~8GB when active

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- [Stability AI](https://stability.ai/) for the SDXL Turbo model
- [Hugging Face](https://huggingface.co/) for the Diffusers library
- [Vite](https://vitejs.dev/) for the blazing fast dev server
- [Framer Motion](https://www.framer.com/motion/) for beautiful animations

---

Made with ❤️ for the AI art community
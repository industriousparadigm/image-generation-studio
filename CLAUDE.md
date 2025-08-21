# CLAUDE.md - AI Assistant Navigation Guide

This document helps AI assistants understand and work with the SDXL Turbo Image Generation Studio codebase effectively.

## Project Overview

This is a full-stack AI image generation application that runs locally on Apple Silicon Macs. It uses SDXL Turbo for ultra-fast image generation (3-5 seconds) with a beautiful, animated React frontend.

## Architecture

### Backend (Python/Flask)
- **Main file**: `backend/app_sdxl_turbo.py`
- **Port**: 8001
- **Key endpoints**:
  - `/health` - Check model status
  - `/generate` - Generate images
  - `/presets` - Get quality presets
  - `/styles` - Get art style templates
- **Model**: SDXL Turbo from Stability AI
- **Device**: Optimized for Apple Silicon (MPS)

### Frontend (React/Vite)
- **Main component**: `frontend/src/App.jsx`
- **Styling**: `frontend/src/App.css` (dark theme with animations)
- **Port**: 5173
- **Key features**:
  - Framer Motion animations
  - React Icons (Feather icons)
  - Canvas-based animated background
  - Tab-based UI (Create/History)

## Key Commands

### Development
```bash
# Start both servers
./start.sh

# Start backend only
cd backend && source venv/bin/activate && python app_sdxl_turbo.py

# Start frontend only
cd frontend && npm run dev

# Run system tests
./test_system.sh
```

### Testing
```bash
# Test backend health
curl http://localhost:8001/health | jq

# Test image generation
curl -X POST http://localhost:8001/generate \
  -H "Content-Type: application/json" \
  -d '{"prompt": "test image", "steps": 1}'
```

## Code Style Guidelines

### Python (Backend)
- Use descriptive logging with emojis for visual clarity
- Handle errors gracefully with try/except blocks
- Return consistent JSON responses
- Use type hints where beneficial
- Follow PEP 8 conventions

### JavaScript/React (Frontend)
- Use functional components with hooks
- Implement Framer Motion for animations
- Use semantic HTML elements
- Keep components focused and modular
- Handle loading/error states properly

### CSS
- Use CSS custom properties for theming
- Implement smooth transitions
- Mobile-responsive design
- Glass-morphism effects for modern UI
- Dark theme with gradient backgrounds

## Important Files

### Core Application
- `backend/app_sdxl_turbo.py` - Main backend server
- `frontend/src/App.jsx` - Main React component
- `frontend/src/App.css` - All styling

### Configuration
- `backend/requirements.txt` - Python dependencies
- `frontend/package.json` - Node dependencies
- `.gitignore` - Ignore patterns

### Scripts
- `start.sh` - Launch both servers
- `test_system.sh` - System health check

### Files to Ignore/Delete
- `backend/app.py` - Old version, use app_sdxl_turbo.py
- `backend/app_*.py` - Test versions (except app_sdxl_turbo.py)
- `backend/download_model.py` - One-time use
- `backend/test_api.py` - Testing only
- Any `__pycache__` directories
- `backend/venv/` - Virtual environment

## Common Tasks

### Adding a New Art Style
1. Edit `backend/app_sdxl_turbo.py`
2. Add to the `styles()` function
3. Format: `{"name": "Style Name", "prompt": "style keywords"}`

### Adding a New Preset
1. Edit `backend/app_sdxl_turbo.py`
2. Add to the `presets()` function
3. Format: `{"name": "Name", "steps": N, "width": W, "height": H}`

### Modifying UI Colors
1. Edit `frontend/src/App.css`
2. Key gradient: lines 10, 63-66 (purple theme)
3. Status colors: lines 90-103

### Changing Ports
- Backend: Edit line ~210 in `backend/app_sdxl_turbo.py`
- Frontend: Configured by Vite (default 5173)

## Performance Optimization

### Backend
- Model loads asynchronously on startup
- Attention slicing enabled for MPS
- FP16 precision for speed
- Warm-up generation on load

### Frontend
- Lazy loading with React Suspense
- Optimized re-renders with proper state management
- Canvas animations on separate layer
- Image history limited to 50 items

## Troubleshooting Guide

### Model Issues
- Model cache: `~/.cache/huggingface/hub/`
- First download: ~6.5GB, takes 5-10 minutes
- Clear cache if corrupted: `rm -rf ~/.cache/huggingface/hub/models--stabilityai--sdxl-turbo`

### Memory Issues
- Reduce batch size to 1
- Use smaller dimensions (512x512)
- Close other applications
- Restart backend to clear memory

### Port Conflicts
- Check ports: `lsof -i :8001` and `lsof -i :5173`
- Common conflicts: Docker (8000), Control Center (5000)
- Alternative ports: 8002, 8003, 5174

## Testing Checklist

Before committing changes:
1. ✅ Backend starts without errors
2. ✅ Frontend compiles without warnings
3. ✅ Image generation works (test with simple prompt)
4. ✅ All endpoints respond correctly
5. ✅ UI animations are smooth
6. ✅ History feature works
7. ✅ Presets and styles apply correctly

## Git Workflow

```bash
# Check status
git status

# Stage changes
git add -A

# Commit with descriptive message
git commit -m "feat: add new feature" # or fix:, docs:, style:, refactor:

# Push to GitHub
git push origin main
```

## Dependencies to Keep Updated

### Critical (Security/Performance)
- `torch` - PyTorch for ML
- `diffusers` - Hugging Face library
- `transformers` - Model handling
- `flask` - Backend server

### UI/UX
- `framer-motion` - Animations
- `react` - UI framework
- `vite` - Build tool

## Environment Variables

Currently none required, but if adding:
1. Create `.env` files in backend/frontend
2. Update `.gitignore` to exclude them
3. Document in README

## Known Issues

1. First generation after model load may show warnings (normal)
2. Node version warnings from Vite (works fine with 20.18)
3. MPS may show efficiency warnings (doesn't affect performance)

## Future Enhancements

Potential improvements to consider:
- Add image-to-image generation
- Implement ControlNet for guided generation
- Add prompt templates/library
- Export/import generation sessions
- Real-time collaborative features
- Mobile responsive improvements

## Quick Reference

### File Structure
```
/
├── backend/
│   ├── app_sdxl_turbo.py  # Main server
│   └── requirements.txt    # Dependencies
├── frontend/
│   ├── src/
│   │   ├── App.jsx        # UI component
│   │   └── App.css        # Styles
│   └── package.json       # Dependencies
├── start.sh               # Launch script
├── test_system.sh         # Health check
├── README.md             # User docs
└── CLAUDE.md            # This file
```

### API Endpoints
- `GET /health` - Model status
- `GET /presets` - Quality presets
- `GET /styles` - Art styles
- `POST /generate` - Create images

### Key React State
- `prompt` - User's text input
- `isGenerating` - Loading state
- `generatedImages` - Results array
- `imageHistory` - Previous generations
- `settings` - Generation parameters

---

*Remember: This is a creative tool meant to inspire and delight users with fast, beautiful AI-generated art.*
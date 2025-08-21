#!/bin/bash

echo "🚀 SDXL Turbo Image Generator - System Test"
echo "==========================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Test backend health
echo "1. Testing Backend Health..."
HEALTH=$(curl -s http://localhost:8001/health)
if [ $? -eq 0 ]; then
    MODEL_LOADED=$(echo $HEALTH | python3 -c "import sys, json; print(json.load(sys.stdin)['model_loaded'])")
    if [ "$MODEL_LOADED" = "True" ]; then
        echo -e "${GREEN}✅ Backend is healthy and model is loaded${NC}"
    else
        echo -e "${YELLOW}⚠ Backend is running but model not loaded${NC}"
    fi
else
    echo -e "${RED}❌ Backend is not responding${NC}"
    echo "Please ensure the backend is running: python app_sdxl_turbo.py"
    exit 1
fi

# Test frontend
echo ""
echo "2. Testing Frontend..."
curl -s http://localhost:5173 > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Frontend is running on http://localhost:5173${NC}"
else
    echo -e "${RED}❌ Frontend is not responding${NC}"
    echo "Please ensure the frontend is running: npm run dev"
    exit 1
fi

# Test image generation
echo ""
echo "3. Testing Image Generation..."
echo "   Generating test image..."
START_TIME=$(date +%s)
RESPONSE=$(curl -s -X POST http://localhost:8001/generate \
  -H "Content-Type: application/json" \
  -d '{"prompt": "A beautiful sunset over mountains", "steps": 1, "width": 512, "height": 512}')
END_TIME=$(date +%s)
DURATION=$((END_TIME - START_TIME))

SUCCESS=$(echo $RESPONSE | python3 -c "import sys, json; data=json.load(sys.stdin); print(data.get('success', False))" 2>/dev/null)
if [ "$SUCCESS" = "True" ]; then
    GEN_TIME=$(echo $RESPONSE | python3 -c "import sys, json; print(f\"{json.load(sys.stdin)['generation_time']:.2f}\")")
    echo -e "${GREEN}✅ Image generated successfully in ${GEN_TIME} seconds${NC}"
else
    echo -e "${RED}❌ Image generation failed${NC}"
    echo "Error: $RESPONSE"
fi

# Test presets endpoint
echo ""
echo "4. Testing API Endpoints..."
curl -s http://localhost:8001/presets > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Presets endpoint working${NC}"
else
    echo -e "${RED}❌ Presets endpoint failed${NC}"
fi

curl -s http://localhost:8001/styles > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Styles endpoint working${NC}"
else
    echo -e "${RED}❌ Styles endpoint failed${NC}"
fi

# Summary
echo ""
echo "==========================================="
echo -e "${GREEN}🎉 System Test Complete!${NC}"
echo ""
echo "📱 Open your browser to: http://localhost:5173"
echo ""
echo "Features available:"
echo "  • SDXL Turbo model for 3-5 second generation"
echo "  • Beautiful animated UI with presets and styles"
echo "  • Image history tracking"
echo "  • Batch generation support"
echo "  • Advanced controls and settings"
echo ""
echo "Try these prompts:"
echo "  1. A cyberpunk city at night with neon lights"
echo "  2. A majestic dragon in a fantasy landscape"
echo "  3. Portrait of a robot in renaissance style"
echo "  4. Abstract colorful explosion of paint"
echo ""
echo "Enjoy creating amazing AI art! 🎨"
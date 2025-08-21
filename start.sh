#!/bin/bash

echo "Starting Local AI Image Generator..."
echo "=================================="
echo ""

echo "Starting Python backend server..."
cd backend
source venv/bin/activate
python app.py &
BACKEND_PID=$!
echo "Backend running with PID: $BACKEND_PID"

sleep 2

echo ""
echo "Starting React frontend..."
cd ../frontend
npm run dev &
FRONTEND_PID=$!
echo "Frontend running with PID: $FRONTEND_PID"

echo ""
echo "=================================="
echo "Application is starting up..."
echo "Frontend: http://localhost:5173"
echo "Backend: http://localhost:5000"
echo ""
echo "Press Ctrl+C to stop both servers"
echo "=================================="

trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT

wait
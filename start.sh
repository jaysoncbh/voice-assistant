#!/bin/bash

echo "Starting Voice Analyzer..."

# Start backend
cd "$(dirname "$0")/backend"
uvicorn app.main:app --reload --port 8000 &
BACKEND_PID=$!
echo "Backend started (PID: $BACKEND_PID) → http://localhost:8000"

# Start frontend
cd "$(dirname "$0")/frontend"
npm run dev &
FRONTEND_PID=$!
echo "Frontend started (PID: $FRONTEND_PID) → http://localhost:5173"

echo ""
echo "Press Ctrl+C to stop both servers."

# Wait and clean up both on exit
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Stopped.'" EXIT
wait

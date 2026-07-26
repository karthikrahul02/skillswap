#!/bin/bash
# start.sh — Run both backend and frontend with one command
# Usage: bash start.sh

echo "Starting SkillSwap..."
echo ""

# Kill any existing instances
pkill -f "python3 app.py" 2>/dev/null
pkill -f "vite" 2>/dev/null

# Start backend
echo "Starting backend on http://localhost:5000 ..."
cd "$(dirname "$0")/server"
python3 app.py &
BACKEND_PID=$!
sleep 2

# Start frontend
echo "Starting frontend on http://localhost:5173 ..."
cd "$(dirname "$0")/client"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "SkillSwap is running!"
echo "  Frontend: http://localhost:5173"
echo "  Backend:  http://localhost:5000"
echo "  API docs: see README.md"
echo ""
echo "Press Ctrl+C to stop both servers."
echo ""

# Wait for Ctrl+C
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Stopped.'" INT
wait

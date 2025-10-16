#!/bin/bash

echo "🚀 Starting CodeReview Pro - Professional Code Review Assistant"
echo ""

# Function to check if port is available
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null 2>&1; then
        echo "⚠️  Port $1 is already in use. Please close the application using it."
        return 1
    fi
    return 0
}

# Check if ports are available
echo "🔍 Checking if ports are available..."
if ! check_port 5000; then
    exit 1
fi

if ! check_port 3000; then
    exit 1
fi

# Start backend
echo "📡 Starting Backend Server..."
cd backend
npm run dev &
BACKEND_PID=$!

# Wait a bit for backend to start
sleep 5

# Start frontend
echo "🌐 Starting Frontend Development Server..."
cd ../frontend
npm start &
FRONTEND_PID=$!

echo ""
echo "=========================================="
echo "   🎉 CodeReview Pro is running!"
echo "=========================================="
echo "   Backend:  http://localhost:5000"
echo "   Frontend: http://localhost:3000"
echo ""
echo "   🔐 Demo Credentials:"
echo "   - Admin: admin / password123"
echo "   - Dev:   developer1 / password123"
echo ""
echo "Press Ctrl+C to stop all servers"
echo ""

# Function to cleanup processes
cleanup() {
    echo ""
    echo "🛑 Shutting down servers..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo "✅ Servers stopped. Goodbye!"
    exit 0
}

# Set up signal handlers
trap cleanup SIGINT SIGTERM

# Wait for processes
wait
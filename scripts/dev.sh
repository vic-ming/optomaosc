#!/bin/bash

echo "🚀 Starting Optoma Monorepo Development Environment"
echo ""

# Function to kill background processes on exit
cleanup() {
    echo ""
    echo "🛑 Stopping all processes..."
    kill $(jobs -p) 2>/dev/null
    exit
}

# Set up signal handlers
trap cleanup SIGINT SIGTERM

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    pnpm install
    echo ""
fi

echo "🔧 Starting applications..."
echo "OSC will be available at: http://localhost:3001"
echo "OAM will be available at: http://localhost:3002"
echo ""
echo "Press Ctrl+C to stop all applications"
echo ""

# Start both applications in background
pnpm dev:OSC &
pnpm dev:OAM &

# Wait for any process to exit
wait 
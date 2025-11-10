#!/bin/bash
set -e
echo "Current directory: $(pwd)"
echo "Listing files:"
ls -la
echo "Changing to web directory..."
cd web
echo "Now in: $(pwd)"
echo "Listing web directory:"
ls -la
echo "Checking if src exists:"
ls -la src/ | head -5 || echo "src directory not found!"
echo "Installing dependencies..."
npm install
echo "Running build..."
npm run build
echo "Build complete!"
ls -la dist/ | head -10


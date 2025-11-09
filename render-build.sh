#!/bin/bash
set -e

echo "🚀 Starting Render build process..."
echo "Node version: $(node --version)"
echo "NPM version: $(npm --version)"
echo "Memory info:"
free -h || echo "free command not available"

echo ""
echo "📦 Installing dependencies..."
npm install --loglevel=error

echo ""
echo "🔨 Building application..."
npm run build

echo ""
echo "✅ Build complete!"
echo "Checking dist directory..."
ls -lah dist/ || echo "Could not list dist directory"

if [ ! -f "dist/index.html" ]; then
  echo "❌ ERROR: index.html not found in dist!"
  exit 1
fi

echo "✅ Build verification passed!"


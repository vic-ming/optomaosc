#!/bin/bash

echo "🏗️  Building All Applications..."
echo ""

# Build shared package first
echo "📦 Building shared package..."
pnpm build:shared
if [ $? -ne 0 ]; then
    echo "❌ Failed to build shared package"
    exit 1
fi

echo "✅ Shared package built successfully"
echo ""

# Build OSC
echo "🔨 Building OSC..."
pnpm build:OSC
if [ $? -ne 0 ]; then
    echo "❌ Failed to build OSC"
    exit 1
fi

echo "✅ OSC built successfully"
echo ""

# Build OAM
echo "🔨 Building OAM..."
pnpm build:OAM
if [ $? -ne 0 ]; then
    echo "❌ Failed to build OAM"
    exit 1
fi

echo "✅ OAM built successfully"
echo ""
echo "🎉 All applications built successfully!" 
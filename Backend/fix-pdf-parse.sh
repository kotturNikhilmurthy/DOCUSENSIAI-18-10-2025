#!/bin/bash
# Fix pdf-parse installation

echo "🔧 Fixing pdf-parse installation..."

# Remove pdf-parse
echo "📦 Removing old pdf-parse..."
npm uninstall pdf-parse

# Clear npm cache for pdf-parse
echo "🧹 Clearing npm cache..."
npm cache clean --force

# Reinstall pdf-parse
echo "📥 Installing fresh pdf-parse..."
npm install pdf-parse@1.1.1

echo "✅ pdf-parse reinstalled successfully!"
echo ""
echo "Now restart your backend server:"
echo "  npm run dev"

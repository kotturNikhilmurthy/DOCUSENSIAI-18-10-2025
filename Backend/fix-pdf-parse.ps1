# Fix pdf-parse installation
Write-Host "🔧 Fixing pdf-parse installation..." -ForegroundColor Cyan

# Remove pdf-parse
Write-Host "📦 Removing old pdf-parse..." -ForegroundColor Yellow
npm uninstall pdf-parse

# Clear npm cache for pdf-parse
Write-Host "🧹 Clearing npm cache..." -ForegroundColor Yellow
npm cache clean --force

# Reinstall pdf-parse
Write-Host "📥 Installing fresh pdf-parse..." -ForegroundColor Yellow
npm install pdf-parse@1.1.1

Write-Host "✅ pdf-parse reinstalled successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Now restart your backend server:" -ForegroundColor Cyan
Write-Host "  npm run dev" -ForegroundColor White

# Trading Journal - Quick Deploy Script

Write-Host "🚀 Trading Journal - Vercel Deployment" -ForegroundColor Cyan
Write-Host ""

# Check if git is initialized
if (-not (Test-Path ".git")) {
    Write-Host "📦 Initializing Git repository..." -ForegroundColor Yellow
    git init
    git add .
    git commit -m "Initial commit: Institutional trading journal with PWA support"
    Write-Host "✅ Git initialized" -ForegroundColor Green
} else {
    Write-Host "✅ Git already initialized" -ForegroundColor Green
}

Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Create GitHub repository at: https://github.com/new" -ForegroundColor White
Write-Host "2. Run these commands:" -ForegroundColor White
Write-Host ""
Write-Host "   git remote add origin https://github.com/YOUR_USERNAME/trading-journal.git" -ForegroundColor Yellow
Write-Host "   git branch -M main" -ForegroundColor Yellow
Write-Host "   git push -u origin main" -ForegroundColor Yellow
Write-Host ""
Write-Host "3. Deploy to Vercel:" -ForegroundColor White
Write-Host "   - Go to https://vercel.com" -ForegroundColor Yellow
Write-Host "   - Click 'New Project'" -ForegroundColor Yellow
Write-Host "   - Import your repository" -ForegroundColor Yellow
Write-Host "   - Add environment variables from .env.local" -ForegroundColor Yellow
Write-Host ""
Write-Host "📱 After deployment, install as PWA on iPhone:" -ForegroundColor Cyan
Write-Host "   - Open in Safari" -ForegroundColor Yellow
Write-Host "   - Tap Share → Add to Home Screen" -ForegroundColor Yellow
Write-Host ""
Write-Host "📚 Full guide: deployment-guide.md" -ForegroundColor Green

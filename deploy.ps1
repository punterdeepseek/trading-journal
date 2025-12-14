# 🚀 Quick Deploy to Production

Write-Host "🚀 Deploying Trading Journal to Production" -ForegroundColor Cyan
Write-Host ""

# Check if there are changes
$status = git status --porcelain
if ($status) {
    Write-Host "📝 Committing changes..." -ForegroundColor Yellow
    
    # Get commit message from user or use default
    $message = Read-Host "Enter commit message (or press Enter for default)"
    if ([string]::IsNullOrWhiteSpace($message)) {
        $message = "Update: $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
    }
    
    git add .
    git commit -m $message
    Write-Host "✅ Changes committed" -ForegroundColor Green
}
else {
    Write-Host "ℹ️  No changes to commit" -ForegroundColor Blue
}

# Push to GitHub
Write-Host ""
Write-Host "📤 Pushing to GitHub..." -ForegroundColor Yellow
git push

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Pushed to GitHub successfully" -ForegroundColor Green
    Write-Host ""
    Write-Host "⏳ Vercel will auto-deploy in ~2 minutes" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "🔗 Check deployment status:" -ForegroundColor White
    Write-Host "   https://vercel.com/dashboard" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "✨ Your changes will be live shortly!" -ForegroundColor Green
}
else {
    Write-Host "❌ Push failed" -ForegroundColor Red
    Write-Host ""
    Write-Host "💡 If you haven't set up GitHub yet:" -ForegroundColor Yellow
    Write-Host "   1. Create repo at: https://github.com/new" -ForegroundColor White
    Write-Host "   2. Run: git remote add origin https://github.com/YOUR_USERNAME/trading-journal.git" -ForegroundColor White
    Write-Host "   3. Run: git push -u origin main" -ForegroundColor White
}

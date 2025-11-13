# Setup Script for Audiobooks on Story Protocol

Write-Host "Setting up Audiobooks on Story Protocol..." -ForegroundColor Cyan
Write-Host ""

# Backend Setup
Write-Host "Installing Backend Dependencies..." -ForegroundColor Yellow
Set-Location backend
npm install

# Create .env from example
if (!(Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "Created backend/.env - Please configure your API keys!" -ForegroundColor Green
} else {
    Write-Host "backend/.env already exists" -ForegroundColor Yellow
}

Set-Location ..

# Frontend Setup
Write-Host ""
Write-Host "Installing Frontend Dependencies..." -ForegroundColor Yellow
Set-Location Frontend
npm install

# Create .env from example
if (!(Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "Created Frontend/.env" -ForegroundColor Green
} else {
    Write-Host "Frontend/.env already exists" -ForegroundColor Yellow
}

Set-Location ..

Write-Host ""
Write-Host "Setup Complete! " -ForegroundColor Green
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "  1. Configure backend/.env with your API keys:" -ForegroundColor White
Write-Host "     - MONGODB_URI (MongoDB connection string)" -ForegroundColor Gray
Write-Host "     - ANTHROPIC_API_KEY (for StoryMate AI)" -ForegroundColor Gray
Write-Host "     - PRIVATE_KEY (wallet for Story Protocol)" -ForegroundColor Gray
Write-Host "     - IPFS credentials (optional)" -ForegroundColor Gray
Write-Host ""
Write-Host "  2. Start MongoDB (if running locally)" -ForegroundColor White
Write-Host ""
Write-Host "  3. Start Backend:" -ForegroundColor White
Write-Host "     cd backend" -ForegroundColor Gray
Write-Host "     npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "  4. Start Frontend (in new terminal):" -ForegroundColor White
Write-Host "     cd Frontend" -ForegroundColor Gray
Write-Host "     npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "  5. Open http://localhost:5173 in your browser!" -ForegroundColor White
Write-Host ""
Write-Host "Your StoryMate is ready to help creators!" -ForegroundColor Magenta

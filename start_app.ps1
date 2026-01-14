$host.ui.RawUI.WindowTitle = "AI News - Agent Architecture"

# Set the script's directory as the base root
$RootPath = $PSScriptRoot
Set-Location $RootPath

Write-Host "Starting Backend API..." -ForegroundColor Cyan
# Run Python from the root directory so 'execution' module is valid
Start-Process -FilePath "python" -ArgumentList "-m uvicorn execution.api:app --reload --port 8000" -NoNewWindow -WorkingDirectory $RootPath
Start-Sleep -Seconds 3

Write-Host "Starting Frontend App..." -ForegroundColor Cyan
Set-Location "$RootPath\web-app"
npm run dev

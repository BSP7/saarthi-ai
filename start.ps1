$ErrorActionPreference = "Stop"
$Root = $PSScriptRoot
Set-Location $Root

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "  Saarthi AI - Full Project Launcher" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan

# 1. Locate Python (.venv first, then system python)
$VenvPython = Join-Path $Root ".venv\Scripts\python.exe"
if (Test-Path $VenvPython) {
    $Python = $VenvPython
} elseif (Get-Command python -ErrorAction SilentlyContinue) {
    $Python = (Get-Command python).Source
} else {
    Write-Error "Python was not found. Please install Python 3.10+ and re-run."
    exit 1
}
Write-Host "[1/4] Using Python: $Python" -ForegroundColor Green

# 2. Ensure backend dependencies are installed
$hasUvicorn = $true
try {
    & $Python -c "import fastapi, uvicorn" 2>$null
    if ($LASTEXITCODE -ne 0) { $hasUvicorn = $false }
} catch {
    $hasUvicorn = $false
}
if (-not $hasUvicorn) {
    Write-Host "[2/4] Installing backend dependencies..." -ForegroundColor Yellow
    & $Python -m pip install -r (Join-Path $Root "backend\requirements.txt")
} else {
    Write-Host "[2/4] Backend dependencies ready." -ForegroundColor Green
}

# 3. Ensure frontend dependencies are installed
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Error "Node.js / npm was not found. Please install Node.js 18+ and re-run."
    exit 1
}
if (-not (Test-Path (Join-Path $Root "node_modules"))) {
    Write-Host "[3/4] Installing frontend dependencies..." -ForegroundColor Yellow
    npm install
} else {
    Write-Host "[3/4] Frontend dependencies ready." -ForegroundColor Green
}

# 4. Start Backend (if port 8000 is free)
$BackendProc = $null
$Port8000InUse = Get-NetTCPConnection -LocalPort 8000 -State Listen -ErrorAction SilentlyContinue
if ($Port8000InUse) {
    Write-Host "[4/4] Backend already listening on http://127.0.0.1:8000" -ForegroundColor Yellow
} else {
    Write-Host "[4/4] Starting Backend (http://127.0.0.1:8000)..." -ForegroundColor Cyan
    $BackendProc = Start-Process -FilePath $Python `
        -ArgumentList "-m", "uvicorn", "--app-dir", "backend", "main:app", "--reload", "--port", "8000" `
        -WorkingDirectory $Root `
        -PassThru `
        -NoNewWindow

    # Wait briefly for backend health endpoint
    for ($i = 0; $i -lt 20; $i++) {
        Start-Sleep -Milliseconds 500
        try {
            $res = Invoke-WebRequest -Uri "http://127.0.0.1:8000/api/health" -UseBasicParsing -TimeoutSec 2
            if ($res.StatusCode -eq 200) {
                Write-Host "      Backend is online!" -ForegroundColor Green
                break
            }
        } catch {}
    }
}

# 5. Start Frontend and clean up backend on exit
Write-Host "Starting Frontend (http://localhost:5173)... Press Ctrl+C to stop both servers." -ForegroundColor Cyan
try {
    Start-Process "http://localhost:5173"
    npm run dev
} finally {
    if ($BackendProc -and -not $BackendProc.HasExited) {
        Write-Host "`nStopping Backend server..." -ForegroundColor Yellow
        Stop-Process -Id $BackendProc.Id -Force -ErrorAction SilentlyContinue
    }
}

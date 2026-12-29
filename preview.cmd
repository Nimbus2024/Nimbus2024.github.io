@echo off
setlocal
where hugo >nul 2>nul
if errorlevel 1 (
  echo Hugo not found. Install Hugo 0.170.1 or newer and add it to PATH.
  pause
  exit /b 1
)
echo Starting Hugo preview at http://localhost:1313
hugo server -D --bind 0.0.0.0

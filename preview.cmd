@echo off
setlocal
set "HUGO=hugo"
where hugo >nul 2>nul
if errorlevel 1 (
  if exist "%LOCALAPPDATA%\Programs\Hugo\hugo.exe" (
    set "HUGO=%LOCALAPPDATA%\Programs\Hugo\hugo.exe"
  ) else (
    echo Hugo not found. Install Hugo 0.170.1 or newer and add it to PATH.
    pause
    exit /b 1
  )
)
echo Starting Hugo preview at http://localhost:1313
"%HUGO%" server -D --bind 0.0.0.0

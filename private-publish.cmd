@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js not found. Install Node.js and try again.
  pause
  exit /b 1
)
set "SRC="
set /p "SRC=Private notes folder (empty for private-src): "
if "%SRC%"=="" (
  node tools\private-encrypt.mjs
) else (
  node tools\private-encrypt.mjs "%SRC%"
)
pause

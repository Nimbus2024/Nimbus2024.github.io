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
if errorlevel 1 (
  echo Encryption failed. Nothing committed.
  pause
  exit /b 1
)
git add -- static/private/data.enc.json
if errorlevel 1 (
  echo git add failed. Is Git installed?
  pause
  exit /b 1
)
git diff --cached --quiet -- static/private/data.enc.json
if errorlevel 1 (
  git commit -m "Update private posts" -- static/private/data.enc.json
  if errorlevel 1 (
    echo git commit failed. Check your Git user.name and user.email.
    pause
    exit /b 1
  )
  git push origin HEAD
  if errorlevel 1 (
    echo git push failed. Open GitHub Desktop and click Push origin.
    pause
    exit /b 1
  )
  echo Done: private posts committed and pushed.
) else (
  echo No changes to private posts. Nothing to commit.
)
pause

@echo off
setlocal
cd /d "%~dp0"
where git >nul 2>nul
if errorlevel 1 (
  echo Git not found. Install Git and try again.
  pause
  exit /b 1
)
set "PATHS=content/posts static/assets/img/posts"
if exist "static\posts" set "PATHS=%PATHS% static/posts"
git status --short -- %PATHS%
git add -A -- %PATHS%
if errorlevel 1 (
  echo git add failed.
  pause
  exit /b 1
)
git diff --cached --quiet -- %PATHS%
if not errorlevel 1 (
  echo No changes to public posts. Nothing to commit.
  pause
  exit /b 0
)
git commit -m "Update posts" -- %PATHS%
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
echo Done: public posts committed and pushed.
pause

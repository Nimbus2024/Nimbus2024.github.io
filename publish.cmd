@echo off
setlocal EnableDelayedExpansion
cd /d "%~dp0"
where git >nul 2>nul
if errorlevel 1 (
  echo Git not found. Install Git and try again.
  pause
  exit /b 1
)
git add -A -- content/posts
if errorlevel 1 (
  echo git add failed.
  pause
  exit /b 1
)
if exist "static\assets\img\posts" (
  git add -A -- static/assets/img/posts
  if errorlevel 1 (
    echo git add failed.
    pause
    exit /b 1
  )
)
if exist "static\posts" (
  git add -A -- static/posts
  if errorlevel 1 (
    echo git add failed.
    pause
    exit /b 1
  )
)
set "PATHS="
git diff --cached --quiet -- content/posts
if errorlevel 1 set "PATHS=!PATHS! content/posts"
if exist "static\assets\img\posts" (
  git diff --cached --quiet -- static/assets/img/posts
  if errorlevel 1 set "PATHS=!PATHS! static/assets/img/posts"
)
if exist "static\posts" (
  git diff --cached --quiet -- static/posts
  if errorlevel 1 set "PATHS=!PATHS! static/posts"
)
if "!PATHS!"=="" (
  echo No changes to public posts. Nothing to commit.
  pause
  exit /b 0
)
git status --short -- !PATHS!
git commit -m "Update posts" -- !PATHS!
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

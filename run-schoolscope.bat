@echo off
setlocal
cd /d "%~dp0"

echo ==================================================
echo   SchoolScope - Educational Facilities Platform
echo ==================================================

if not exist "node_modules" (
  echo Installing dependencies...
  call npm install
  if errorlevel 1 (
    echo Failed to install dependencies.
    pause
    exit /b 1
  )
)

if not exist ".next\BUILD_ID" (
  echo Building production bundle...
  call npm run build
  if errorlevel 1 (
    echo Production build failed.
    pause
    exit /b 1
  )
)

echo Launching SchoolScope at http://localhost:3000 ...
start "" cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:3000"
call npm run start

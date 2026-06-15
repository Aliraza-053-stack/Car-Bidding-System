@echo off
TITLE Auto-Care Platform Quick Start
COLOR 0A

echo ==========================================
echo    PREMIUM AUTO-CARE PLATFORM STARTUP
echo ==========================================
echo.

:: Start Backend
echo [1/2] Starting Backend Server...
start "Backend Server" cmd /k "cd /d \"%~dp0start backend\" && echo Backend is running... && npm start"

:: Wait a moment for backend to initialize
timeout /t 3 /nobreak > nul

:: Start Frontend
echo [2/2] Starting Frontend Application...
start "Frontend App" cmd /k "cd /d \"%~dp0frontend\" && echo Frontend is starting... && npm run dev"

echo.
echo ==========================================
echo    SERVICES ARE STARTING IN NEW WINDOWS
echo ==========================================
echo.
echo Closing this window in 5 seconds...
timeout /t 5 > nul
exit

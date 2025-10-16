@echo off
echo Starting CodeReview Pro - Professional Code Review Assistant
echo.

echo [1/2] Starting Backend Server...
cd backend
start "CodeReview Backend" cmd /k "npm run dev || npm start"

timeout /t 3 /nobreak

echo [2/2] Starting Frontend Development Server...
cd ../frontend
start "CodeReview Frontend" cmd /k "npm start"

echo.
echo ========================================
echo   CodeReview Pro is starting up!
echo ========================================
echo   Backend:  http://localhost:5000
echo   Frontend: http://localhost:3000
echo.
echo   Demo Credentials:
echo   - Admin: admin / password123
echo   - Dev:   developer1 / password123
echo.
echo Press any key to exit...
pause >nul
@echo off
echo Starting AI Backend Server...
echo.
echo Checking Python installation...
python --version
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    pause
    exit /b 1
)

echo.
echo Checking required packages...
python -c "import flask, torch, pandas, sklearn, joblib" 2>nul
if errorlevel 1 (
    echo ERROR: Some required packages are missing
    echo Please run: pip install -r requirements.txt
    pause
    exit /b 1
)

echo.
echo Starting Flask server on http://localhost:5000
echo Press Ctrl+C to stop the server
echo.

cd backend
python app.py

pause

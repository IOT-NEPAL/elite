@echo off
title AccessiVerse - Revolutionary Accessibility Platform
color 0A

echo.
echo  ========================================
echo  AccessiVerse - Accessibility Platform
echo  ========================================
echo  Developed by UNI-Elite Team
echo  National Hackathon - ARC Club
echo  Budanilkantha School
echo  ========================================
echo.

echo [INFO] Starting AccessiVerse Platform...
echo [INFO] Checking Python installation...

python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed or not in PATH
    echo [INFO] Please install Python 3.7+ from https://python.org
    pause
    exit /b 1
)

echo [SUCCESS] Python found!
echo [INFO] Checking required packages...

pip show flask >nul 2>&1
if %errorlevel% neq 0 (
    echo [INFO] Installing Flask...
    pip install flask
)

pip show flask-cors >nul 2>&1
if %errorlevel% neq 0 (
    echo [INFO] Installing Flask-CORS...
    pip install flask-cors
)

pip show google-generativeai >nul 2>&1
if %errorlevel% neq 0 (
    echo [INFO] Installing Google Generative AI...
    pip install google-generativeai
)

echo [SUCCESS] All packages ready!
echo.

echo [INFO] Starting AccessiVerse Server...
echo [INFO] Platform will be available at: http://localhost:8000
echo [INFO] Press Ctrl+C to stop the server
echo.

echo ========================================
echo  AccessiVerse Features:
echo ========================================
echo  🎤 Voice Recognition & Control
echo  🤖 AI-Powered Assistant (Sewa Sathi)
echo  👁️  Face & Eye Tracking
echo  🔊 Text-to-Speech Engine
echo  ♿ Universal Accessibility Design
echo  📱 Cross-Platform Support
echo ========================================
echo.

echo [INFO] Opening AccessiVerse in your browser...
timeout /t 2 /nobreak >nul
start http://localhost:8000

echo [INFO] Starting unified AccessiVerse server...
python main_launcher.py

echo.
echo [INFO] AccessiVerse stopped.
pause

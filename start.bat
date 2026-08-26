@echo off
REM ==========================================================
REM  Premium Portfolio — One-Click Launcher (Windows)
REM  Installs requirements + starts the Flask server
REM ==========================================================
title Premium Portfolio - Flask Launcher
cd /d "%~dp0"

echo.
echo  ========================================================
echo            PREMIUM PORTFOLIO  -  START SCRIPT
echo  ========================================================
echo.

REM ---- 1) Check Python is installed ----
where python >nul 2>nul
if errorlevel 1 (
    echo  [X] Python was not found on your PATH.
    echo      Install Python 3.9+ from https://www.python.org/downloads/
    echo      ^(tick "Add Python to PATH" during install^)
    echo.
    pause
    exit /b 1
)

echo  [1/4] Python found:
python --version
echo.

REM ---- 2) Create virtual environment (first run only) ----
if not exist ".venv\Scripts\activate.bat" (
    echo  [2/4] Creating virtual environment...
    python -m venv .venv
    if errorlevel 1 (
        echo  [X] Failed to create virtual environment.
        pause
        exit /b 1
    )
) else (
    echo  [2/4] Virtual environment already exists.
)
echo.

REM ---- 3) Activate it ----
call ".venv\Scripts\activate.bat"

REM ---- 4) Install / update requirements ----
echo  [3/4] Installing requirements...
python -m pip install --upgrade pip >nul 2>nul
pip install -r requirements.txt
if errorlevel 1 (
    echo  [X] Failed to install requirements.
    pause
    exit /b 1
)
echo.

REM ---- 5) Launch ----
echo  [4/4] Starting Flask server...
echo  --------------------------------------------------------
echo   Open in your browser:  http://localhost:5000
echo   Press Ctrl+C in this window to stop the server.
echo  --------------------------------------------------------
echo.

REM Open the browser a few seconds after the server boots (non-blocking)
start "" powershell -WindowStyle Hidden -Command "Start-Sleep -Seconds 4; Start-Process 'http://localhost:5000'"

python app.py

echo.
echo  Server stopped. Press any key to exit.
pause >nul

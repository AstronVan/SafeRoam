@echo off
title SafeRoam Localhost Server
:: Navigate explicitly to the script's directory (the project root where index.html is located)
cd /d "%~dp0"
echo ===================================================
echo   Starting SafeRoam Development Server
echo   Root Directory: %~dp0
echo ===================================================
python server.py --open
pause

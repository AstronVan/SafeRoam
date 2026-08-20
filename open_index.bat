@echo off
title SafeRoam - Launch index.html
cd /d "%~dp0"
echo Opening SafeRoam index.html on Localhost...
start http://localhost:8000/index.html

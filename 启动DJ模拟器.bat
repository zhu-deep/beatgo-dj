@echo off
chcp 936 >nul
title BeatGo DJ
cd /d "%~dp0"
echo.
echo   Starting BeatGo DJ...
echo.
if exist "C://Program Files//nodejs//node.exe" goto usenode
where node >nul 2>nul
if errorlevel 1 goto nonode
:usenode
node "%~dp0start-server.js"
goto end
:nonode
echo   [ERROR] Node.js not found. Install from https://nodejs.org
pause
goto end
:end
echo.
echo   Server stopped.
pause

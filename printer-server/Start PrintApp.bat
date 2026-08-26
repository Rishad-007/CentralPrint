@echo off
title PrintApp Server
cd /d "%~dp0"
echo Starting PrintApp server...
node server.js
echo.
echo The server stopped (window would close otherwise).
pause

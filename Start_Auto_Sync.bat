@echo off
title CineWatch Auto-Sync & Cache Service
cls
echo ==========================================================
echo   CineWatch Live Auto-Sync ^& Cache Busting Service
echo ==========================================================
echo.
echo  - Watches both root and cinewatch-app folders
echo  - Verifies JS syntax before pushing (never pushes broken code)
echo  - Rebuilds series-index.js ^& anime-index.js automatically
echo  - Bumps browser cache version (?v=...) on every save
echo  - Pushes live updates directly to GitHub
echo.
echo Press Ctrl+C anytime to stop.
echo ==========================================================
echo.
cd /d "%~dp0"
set "NODE_BIN=node"
if exist "C:\Program Files\nodejs\node.exe" set "NODE_BIN=C:\Program Files\nodejs\node.exe"
"%NODE_BIN%" auto_sync.js
pause

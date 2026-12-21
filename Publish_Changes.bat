@echo off
title CineWatch - Publish Changes to Live Site
cls
echo ==========================================================
echo   CineWatch One-Click Publisher (Sync + Cache Bust + Push)
echo ==========================================================
echo.
cd /d "%~dp0"
set "NODE_BIN=node"
if exist "C:\Program Files\nodejs\node.exe" set "NODE_BIN=C:\Program Files\nodejs\node.exe"
"%NODE_BIN%" auto_sync.js --once
echo.
pause

@echo off
title Publish to CineWatch
cls
echo ============================================
echo   Publishing your changes to CineWatch...
echo ============================================
echo.
cd /d "%~dp0"
set "NODE_BIN=node"
if exist "C:\Program Files\nodejs\node.exe" set "NODE_BIN=C:\Program Files\nodejs\node.exe"
"%NODE_BIN%" auto_sync.js --once
echo.
if %errorlevel% equ 0 (
  echo ============================================
  echo   ALL DONE! Your site will update in ~1 min.
  echo ============================================
) else (
  echo ============================================
  echo   SOMETHING WENT WRONG - see message above.
  echo ============================================
)
echo.
pause

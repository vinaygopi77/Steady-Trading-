@echo off
title Steady - keep this window open while you use the app
cd /d "%~dp0"
if not exist node_modules (
  echo Installing for the first time, please wait...
  call npm install
)
echo Starting Steady...
start "" cmd /c "timeout /t 5 >nul & start chrome --app=http://localhost:5173 --window-size=430,932 || start msedge --app=http://localhost:5173 --window-size=430,932"
call npm run dev -- --port 5173

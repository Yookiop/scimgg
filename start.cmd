@echo off
rem ---------------------------------------------------------------------------
rem  Boss Simulator dev launcher (Windows).
rem
rem  Double-click this file to play. It:
rem    1. installs npm dependencies on first use,
rem    2. generates the game assets on first use (npm run setup, a few minutes),
rem    3. starts the dev server on the FIXED origin http://127.0.0.1:5173/ and
rem       opens it in your default browser.
rem
rem  The origin must stay http://127.0.0.1:5173: the app keeps its settings in
rem  the browser's localStorage per origin, so a different host or port is a
rem  different set of settings (layout, keybinds, loadouts, ...). Vite is
rem  started with --strictPort so it never silently moves to 5174.
rem
rem  Keep this window open while you play; closing it stops the server.
rem ---------------------------------------------------------------------------
setlocal
cd /d "%~dp0"

set "NODE_DIR="
where node >nul 2>nul
if errorlevel 1 (
  rem A freshly installed Node may not be on this shell's PATH yet: look in the
  rem usual WinGet package location before giving up.
  for /d %%D in ("%LOCALAPPDATA%\Microsoft\WinGet\Packages\OpenJS.NodeJS*") do (
    for /d %%V in ("%%~fD\node-v*-win-x64") do (
      if exist "%%~fV\node.exe" set "NODE_DIR=%%~fV"
    )
  )
)
if defined NODE_DIR set "PATH=%NODE_DIR%;%PATH%"
where node >nul 2>nul
if errorlevel 1 (
  echo [start] Node.js is not on PATH.
  echo [start] Install it from https://nodejs.org/ ^(LTS^), then run this file again.
  pause
  exit /b 1
)

if not exist "node_modules\vite" (
  echo [start] Installing npm dependencies ^(one time^)...
  call npm.cmd ci --no-audit --no-fund
  if errorlevel 1 goto :failed
)

if not exist "public\osrs-cache\disk.zip" (
  echo [start] Generating game assets ^(one time, a few minutes^)...
  call npm.cmd run setup
  if errorlevel 1 goto :failed
)

rem A server from an earlier run may still be listening: just open the browser.
powershell -NoProfile -Command "if (Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue) { exit 0 } else { exit 1 }"
if not errorlevel 1 (
  echo [start] The simulator is already running at http://127.0.0.1:5173/
  start "" "http://127.0.0.1:5173/"
  exit /b 0
)

echo [start] Starting the simulator at http://127.0.0.1:5173/ ...
echo [start] Keep this window open. Press Ctrl+C to stop.
call npm.cmd run dev -- --port 5173 --strictPort --open
goto :eof

:failed
echo.
echo [start] Something went wrong; read the messages above.
pause
exit /b 1

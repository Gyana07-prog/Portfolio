@echo off
setlocal
cd /d "%~dp0"
call "%~dp0env\activate.cmd"
if errorlevel 1 goto failed

if /i "%~1"=="shell" (
  echo Portfolio environment active. Run npm run dev to start the site. Type exit to leave.
  "%ComSpec%" /d /k
  exit /b
)

if not exist "node_modules\" (
  if not exist "env\node_modules\" mkdir "env\node_modules"
  mklink /J "node_modules" "%~dp0env\node_modules"
  if errorlevel 1 goto failed
)
if /i "%~1"=="install" (
  call npm.cmd ci --no-audit --no-fund
  exit /b
)
if not exist "node_modules\.bin\vite.cmd" (
  call npm.cmd ci --no-audit --no-fund
  if errorlevel 1 goto failed
)
if "%~1"=="" (
  call npm.cmd run dev -- --host 127.0.0.1 --open
) else if /i "%~1"=="dev" (
  call npm.cmd run dev -- --host 127.0.0.1
) else if /i "%~1"=="build" (
  call npm.cmd run build
) else if /i "%~1"=="test" (
  call npm.cmd test
) else if /i "%~1"=="preview" (
  node -e "const fs=require('node:fs');const built=fs.statSync('dist/index.html',{throwIfNoEntry:false});if(!built || ['.env','.env.local','.env.production','.env.production.local'].some(file=>fs.existsSync(file) && fs.statSync(file).mtimeMs>built.mtimeMs)) process.exit(1)"
  if errorlevel 1 (
    echo Refreshing the portfolio build...
    call npm.cmd run build
    if errorlevel 1 goto failed
  )
  call npm.cmd run preview -- --host 127.0.0.1 --port 4173
) else (
  echo Usage: portfolio.cmd [dev^|build^|test^|preview^|install^|shell]
  exit /b 1
)
if errorlevel 1 goto failed
exit /b 0

:failed
if "%~1"=="" pause
exit /b 1

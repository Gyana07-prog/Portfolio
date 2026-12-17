@echo off
if not exist "%~dp0node\node.exe" (
  echo The local runtime is missing from env\node.
  exit /b 1
)
if not exist "%~dp0node\node_modules\npm\bin\npm-cli.js" (
  echo The bundled npm files are missing from env\node.
  exit /b 1
)
set "PORTFOLIO_ENV=%~dp0"
set "PATH=%PORTFOLIO_ENV%node;%PORTFOLIO_ENV%global;%PATH%"
set "npm_config_cache=%PORTFOLIO_ENV%npm-cache"
set "npm_config_prefix=%PORTFOLIO_ENV%global"
set "npm_config_prefer_offline=true"
set "npm_config_update_notifier=false"
set "TMP=%PORTFOLIO_ENV%tmp"
set "TEMP=%PORTFOLIO_ENV%tmp"
if not exist "%TEMP%\" mkdir "%TEMP%"
exit /b 0

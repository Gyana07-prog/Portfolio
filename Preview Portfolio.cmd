@echo off
cd /d "%~dp0"
call "%~dp0portfolio.cmd" preview
if errorlevel 1 pause

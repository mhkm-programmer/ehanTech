@echo off
rem Once a day, started by Windows: new jobs on the jobs page. Nothing else on the website changes.
cd /d "%~dp0.."
if not exist "dist\index.html" exit /b 0
call node scripts\jobs.mjs --built > "%TEMP%\ehan-jobs.log" 2>&1
call firebase deploy --only hosting >> "%TEMP%\ehan-jobs.log" 2>&1

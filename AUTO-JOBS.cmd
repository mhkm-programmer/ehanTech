@echo off
rem Double-click: switches the daily refresh of the jobs page on or off.
cd /d "%~dp0"
echo.
echo  JOBS PAGE: NEW JOBS EVERY DAY
echo.
echo  1 = ON   Windows gets the new jobs every day at 10:00 and puts them online.
echo           The computer must be on. If it was off, it is done when you start it.
echo  2 = OFF
echo.
choice /c 12 /n /m "Press 1 or 2: "
if errorlevel 2 goto off
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; $a=New-ScheduledTaskAction -Execute (Join-Path (Get-Location) 'scripts\jobs-daily.cmd'); $t=New-ScheduledTaskTrigger -Daily -At '10:00'; $s=New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries; Register-ScheduledTask -TaskName 'Ehan Tech jobs' -Action $a -Trigger $t -Settings $s -Force | Out-Null"
if errorlevel 1 (echo  It did not work. Send a photo of this window to Claude.) else (echo. & echo  DAILY JOBS: ON)
goto end
:off
schtasks /Delete /F /TN "Ehan Tech jobs" >nul 2>&1
echo.
echo  DAILY JOBS: OFF
:end
echo.
pause

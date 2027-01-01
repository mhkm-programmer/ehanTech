@echo off
rem Double-click: builds the website, puts it online and switches on the order photos.
cd /d "%~dp0"
echo Putting the website online. This takes a few minutes. Please wait...
call npm run deploy
echo.
echo Read the line that starts with ORDER PHOTOS above.
pause

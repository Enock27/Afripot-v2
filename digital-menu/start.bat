@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Please install Node.js first: https://nodejs.org  ^(choose the LTS version^) & pause & exit /b 1)
if not exist node_modules (echo First start: installing, this can take a few minutes... & call npm install || (pause & exit /b 1))
if not exist dist\index.html call npm run build
start "" cmd /c "timeout /t 8 >nul & start http://localhost:3000/admin/"
call npm start
pause

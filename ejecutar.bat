@echo off
title TetrisIA
cd /d "%~dp0"

where npm >nul 2>nul
if errorlevel 1 (
    echo Falta Node.js 22 o superior: https://nodejs.org
    pause
    exit /b 1
)

if not exist node_modules (
    echo Instalando dependencias...
    call npm ci
    if errorlevel 1 (
        pause
        exit /b 1
    )
)

rem La API solo arranca si ya se preparo la base con "npm run db:crear".
findstr /b "SECRETO=" .env >nul 2>nul
if not errorlevel 1 start "Hornada API" cmd /k npm run api

echo Abriendo el juego en http://localhost:5320
call npm run dev -- --open
pause

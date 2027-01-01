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

rem La primera vez se prepara la base (hace falta MySQL en marcha, por ejemplo Laragon).
findstr /b "SECRETO=" .env >nul 2>nul
if errorlevel 1 (
    echo Preparando la base de datos...
    call npm run db:crear
    if not errorlevel 1 call npm run db:demo
)

rem La API aplica sola las migraciones pendientes. Sin base, el juego funciona en local.
findstr /b "SECRETO=" .env >nul 2>nul
if errorlevel 1 (
    echo No se pudo preparar la base: inicia MySQL y vuelve a ejecutar este archivo.
) else (
    netstat -ano | findstr /c:":4320 " | findstr LISTENING >nul
    if errorlevel 1 start "Hornada API" cmd /k npm run api
)

echo Abriendo el juego en http://localhost:5320
call npm run dev -- --open
pause

@echo off
REM SNAIRK - local dev server (Windows)
REM Usage: dev-server.bat [port] [--no-dev-mode] [--lan]
REM   port            default: 5173
REM   --no-dev-mode   don't force DEV_MODE on for this run (no dev banner)
REM   --lan           listen on all interfaces so phones/tablets on your network can
REM                   open it, and print the addresses to use (default: 127.0.0.1 only)
setlocal
cd /d "%~dp0"

set "DEV=1"
set "HOST=127.0.0.1"
set "PORT=5173"
:args
if "%~1"=="" goto run
if /i "%~1"=="--no-dev-mode" (
    set "DEV=0"
) else if /i "%~1"=="--lan" (
    set "HOST=0.0.0.0"
) else (
    echo %~1| findstr /r "^[0-9][0-9]*$" >nul
    if errorlevel 1 (
        echo Unknown option: %~1
        echo Usage: dev-server.bat [port] [--no-dev-mode] [--lan]
        exit /b 1
    )
    set "PORT=%~1"
)
shift
goto args

:run
if not exist node_modules call npm install
if "%DEV%"=="1" (set "VITE_DEV_MODE=1") else (set "VITE_DEV_MODE=")
echo SNAIRK running at http://127.0.0.1:%PORT%
if "%HOST%"=="0.0.0.0" (
    echo On your local network ^(--lan^), open one of these on the other device:
    for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do (
        for /f "tokens=* delims= " %%b in ("%%a") do echo     http://%%b:%PORT%
    )
    echo   ^(usually the 192.168.x.x one; allow Node through the firewall if asked^)
)
call npx vite --host %HOST% --port %PORT% --strictPort

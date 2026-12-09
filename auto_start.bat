@echo off
chcp 65001 >nul
setlocal EnableExtensions

title Hung Thai CV - Auto Start
cd /d "%~dp0"

echo ==================================================
echo   Hung Thai CV - Khoi dong tu dong (Auto Start)
echo ==================================================
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo [LOI] Khong tim thay Node.js. Vui long cai dat Node.js tai https://nodejs.org/
    pause
    exit /b 1
)

where npm >nul 2>&1
if errorlevel 1 (
    echo [LOI] Khong tim thay npm. Vui long kiem tra lai cai dat Node.js.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo [1/3] Chua co node_modules. Dang cai dat cac goi phu thuoc...
    call npm install
    if errorlevel 1 (
        echo [LOI] Cai dat dependencies that bai.
        pause
        exit /b 1
    )
    echo.
) else (
    echo [1/3] Da co node_modules.
)

set "PORT=3000"
if exist ".env" (
    for /f "usebackq eol=# tokens=1,* delims==" %%A in (".env") do (
        if /i "%%A"=="PORT" if not "%%B"=="" set "PORT=%%B"
    )
)
if exist ".env.local" (
    for /f "usebackq eol=# tokens=1,* delims==" %%A in (".env.local") do (
        if /i "%%A"=="PORT" if not "%%B"=="" set "PORT=%%B"
    )
)

if not exist ".env" if not exist ".env.local" (
    echo [Luu y] Chua co file .env hoac .env.local ^(co the copy tu .env.example neu can GEMINI_API_KEY^).
)

echo [2/3] Dang cho server san sang de tu dong mo trinh duyet tai http://localhost:%PORT% ...
start "" /b powershell -NoProfile -WindowStyle Hidden -Command "for ($i=0; $i -lt 60; $i++) { try { $r = Invoke-WebRequest -Uri 'http://localhost:%PORT%/api/health' -UseBasicParsing -TimeoutSec 2; if ($r.StatusCode -eq 200) { Start-Process 'http://localhost:%PORT%'; break } } catch {}; Start-Sleep -Seconds 1 }"

echo [3/3] Dang khoi dong server (npm run dev)...
echo Nhan Ctrl+C de dung server.
echo.
call npm run dev

echo.
echo Server da dung.
pause
endlocal

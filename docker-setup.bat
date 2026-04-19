@echo off
REM DevCloudX Docker Setup Script for Windows PowerShell

echo.
echo ╔════════════════════════════════════════╗
echo ║    DevCloudX Docker Setup Script       ║
echo ╚════════════════════════════════════════╝
echo.

REM Check if Docker is installed
where docker >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Docker is not installed or not in PATH.
    echo Please install Docker Desktop first: https://www.docker.com/products/docker-desktop
    exit /b 1
)

echo [OK] Docker found

REM Check if .env file exists
if not exist .env (
    echo [INFO] Creating .env file from .env.example...
    copy .env.example .env
    echo [OK] .env file created
)

REM Pull latest images
echo.
echo [INFO] Pulling latest Docker images...
call docker-compose pull

REM Start containers
echo.
echo [INFO] Starting Docker containers...
call docker-compose up -d

echo [OK] Docker containers started

REM Wait for services
echo.
echo [INFO] Waiting 10 seconds for services to initialize...
timeout /t 10 /nobreak

REM Check status
echo.
echo [INFO] Checking service status...
call docker-compose ps

REM Check if node_modules exists
if not exist node_modules (
    echo.
    echo [INFO] Installing Node.js dependencies...
    call npm install
    echo [OK] Dependencies installed
) else (
    echo [OK] Node modules already installed
)

echo.
echo ╔════════════════════════════════════════╗
echo ║    Setup Complete! Services Ready     ║
echo ╚════════════════════════════════════════╝
echo.

echo Services are now available at:
echo   [WEB]  http://localhost:3000
echo   [DB]   http://localhost:5050 (PgAdmin)
echo   [API]  localhost:5432 (PostgreSQL)
echo.

echo Credentials:
echo   PgAdmin Email:    admin@devcloudx.com
echo   PgAdmin Password: admin123
echo   Database User:    devcloudx
echo   Database Pass:    devcloudx123
echo.

echo Next step: Start your Node.js app
echo   npm start
echo.

echo Useful commands:
echo   docker-compose logs -f       (View logs)
echo   docker-compose ps            (Check status)
echo   docker-compose restart       (Restart services)
echo   docker-compose down          (Stop services)
echo   docker-compose down -v       (Stop and remove volumes)
echo.

pause

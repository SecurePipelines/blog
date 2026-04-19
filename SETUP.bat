@echo off
REM One-click Docker + Node setup for DevCloudX
REM Just double-click this file to get everything running!

setlocal enabledelayedexpansion

echo.
echo ╔════════════════════════════════════════════════════════╗
echo ║     DevCloudX - One-Click Setup (Windows)              ║
echo ║     Powered by Docker and Node.js                      ║
echo ╚════════════════════════════════════════════════════════╝
echo.

REM Step 1: Check Docker
echo [STEP 1/5] Checking Docker installation...
where docker >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Docker not found!
    echo.
    echo Please install Docker Desktop from:
    echo   https://www.docker.com/products/docker-desktop
    echo.
    pause
    exit /b 1
)
echo [OK] Docker is installed
echo.

REM Step 2: Create .env
echo [STEP 2/5] Setting up environment...
if not exist .env (
    copy .env.example .env >nul 2>&1
    echo [OK] Created .env from template
) else (
    echo [OK] .env already exists
)
echo.

REM Step 3: Start Docker
echo [STEP 3/5] Starting Docker containers...
echo          (This may take 30-60 seconds on first run)
docker-compose up -d
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to start Docker containers
    pause
    exit /b 1
)
echo [OK] Docker containers started
echo.

REM Wait for database
echo [WAITING] Initializing database...
timeout /t 15 /nobreak >nul

REM Step 4: Install npm packages
echo.
echo [STEP 4/5] Installing Node.js dependencies...
if not exist node_modules (
    call npm install
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Failed to install npm packages
        pause
        exit /b 1
    )
    echo [OK] Dependencies installed
) else (
    echo [OK] Dependencies already installed
)
echo.

REM Step 5: Done!
echo [STEP 5/5] Setup complete!
echo.

REM Display summary
echo ╔════════════════════════════════════════════════════════╗
echo ║              ✓ SETUP SUCCESSFUL                        ║
echo ╚════════════════════════════════════════════════════════╝
echo.
echo Your DevCloudX services are now running:
echo.
echo   🌐 Website ......... http://localhost:3000
echo   🗄️  Database UI ..... http://localhost:5050
echo      - Email:    admin@devcloudx.com
echo      - Password: admin123
echo.
echo   💾 Database ........ localhost:5432
echo      - User:     devcloudx
echo      - Password: devcloudx123
echo.
echo ═══════════════════════════════════════════════════════════
echo.
echo NEXT STEP: Start your Node.js server
echo.
echo Open a NEW PowerShell window and run:
echo   npm start
echo.
echo Or type Ctrl+C and run:
echo   npm start
echo.
echo ═══════════════════════════════════════════════════════════
echo.
echo USEFUL COMMANDS:
echo   docker-compose ps        (Check status)
echo   docker-compose logs -f   (View logs)
echo   docker-compose down      (Stop services)
echo.
echo DOCUMENTATION:
echo   - QUICKSTART.md  ... Get started in 5 minutes
echo   - DOCKER_SETUP.md ... Complete Docker guide
echo   - README.md ...... Full project documentation
echo.

pause

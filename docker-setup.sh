#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${YELLOW}╔════════════════════════════════════════╗${NC}"
echo -e "${YELLOW}║    DevCloudX Docker Setup Script       ║${NC}"
echo -e "${YELLOW}╚════════════════════════════════════════╝${NC}\n"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo -e "${RED}✗ Docker is not installed. Please install Docker Desktop first.${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Docker found${NC}"

# Check if .env file exists
if [ ! -f .env ]; then
    echo -e "${YELLOW}! .env file not found. Creating from .env.example...${NC}"
    cp .env.example .env
    echo -e "${GREEN}✓ .env file created${NC}"
fi

# Pull latest images
echo -e "\n${YELLOW}Pulling latest images...${NC}"
docker-compose pull

# Start containers
echo -e "\n${YELLOW}Starting Docker containers...${NC}"
docker-compose up -d

# Wait for services to be ready
echo -e "\n${YELLOW}Waiting for services to be ready...${NC}"
sleep 10

# Check service status
if docker-compose ps | grep -q "healthy"; then
    echo -e "${GREEN}✓ Docker services started successfully${NC}"
else
    echo -e "${YELLOW}! Services may still be starting...${NC}"
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo -e "\n${YELLOW}Installing Node.js dependencies...${NC}"
    npm install
    echo -e "${GREEN}✓ Dependencies installed${NC}"
fi

echo -e "\n${GREEN}╔════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║    Setup Complete! Services Ready     ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════╝${NC}\n"

echo -e "${YELLOW}Services are now available at:${NC}"
echo -e "  🌐 Website:  http://localhost:3000"
echo -e "  🗄️  PgAdmin:  http://localhost:5050"
echo -e "  💾 Database: localhost:5432\n"

echo -e "${YELLOW}Next step: Run your Node.js app${NC}"
echo -e "  npm start\n"

echo -e "${YELLOW}Useful commands:${NC}"
echo -e "  docker-compose logs -f       (View logs)"
echo -e "  docker-compose ps            (Check status)"
echo -e "  docker-compose down          (Stop services)"
echo -e "  docker-compose down -v       (Stop and remove volumes)\n"

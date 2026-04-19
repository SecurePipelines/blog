# Docker Setup Guide for DevCloudX

This guide explains how to set up and run the DevCloudX website with Docker and Docker Compose.

## Prerequisites

- Docker Desktop installed ([Download](https://www.docker.com/products/docker-desktop))
- Docker Compose (included with Docker Desktop)
- Git (for version control)

## Quick Start

### 1. Clone/Download the Project
```bash
cd C:\Users\abhis\Desktop\WebSite
```

### 2. Create .env File
Copy the `.env.example` to `.env`:
```bash
cp .env.example .env
```

Or on Windows PowerShell:
```powershell
Copy-Item .env.example .env
```

### 3. Start Docker Containers
```bash
docker-compose up -d
```

This will start:
- **PostgreSQL Database** on port 5432
- **PgAdmin** (Database GUI) on port 5050
- **Node.js App** on port 3000

### 4. Install Dependencies
```bash
npm install
```

### 5. Start the Node.js Server
```bash
npm start
```

Visit:
- 🌐 **Website**: http://localhost:3000
- 🗄️ **PgAdmin**: http://localhost:5050

## Docker Commands

### Start Services
```bash
docker-compose up -d
```

### Stop Services
```bash
docker-compose down
```

### Stop and Remove All Data
```bash
docker-compose down -v
```

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f postgres
docker-compose logs -f pgadmin
```

### Restart Services
```bash
docker-compose restart
```

### Rebuild Images
```bash
docker-compose build --no-cache
docker-compose up -d
```

## Database Access

### Using PgAdmin (Web UI)
1. Go to http://localhost:5050
2. Login with credentials from `.env`:
   - Email: `admin@devcloudx.com` (default)
   - Password: `admin123` (default)
3. Add Server:
   - Host: `postgres`
   - Port: `5432`
   - Username: `devcloudx`
   - Password: `devcloudx123`
   - Database: `devcloudx_db`

### Using psql (Command Line)
```bash
# Access the PostgreSQL container
docker-compose exec postgres psql -U devcloudx -d devcloudx_db

# Common commands in psql:
\dt                    # List tables
\d contacts            # Describe table structure
SELECT * FROM contacts;
\q                     # Quit
```

## Environment Variables

Edit `.env` file to customize:

```env
# Server
PORT=3000
NODE_ENV=development

# Database
DB_USER=devcloudx
DB_PASSWORD=devcloudx123
DB_NAME=devcloudx_db
DB_HOST=postgres
DB_PORT=5432

# PgAdmin
PGADMIN_EMAIL=admin@devcloudx.com
PGADMIN_PASSWORD=admin123
```

## Database Schema

The initial database includes:

### Tables
- **contacts** - Store website inquiries
- **services** - Service offerings
- **inquiries** - Support inquiries
- **clients** - Client information
- **projects** - Projects associated with clients

### Indexes
- Email indexes for fast lookups
- Status indexes for filtering
- Foreign key relationships

## Troubleshooting

### Port Already in Use
If port 5432 or 3000 is already in use:

1. Find the process:
```bash
# Windows PowerShell
netstat -ano | findstr :5432
```

2. Kill the process:
```bash
taskkill /PID <PID> /F
```

3. Or change the port in `.env`:
```env
DB_PORT=5433
```

### Database Connection Failed
```bash
# Check if PostgreSQL is running
docker-compose ps

# Restart database
docker-compose restart postgres
```

### Clear Database and Start Fresh
```bash
# Remove containers and volumes
docker-compose down -v

# Restart
docker-compose up -d
```

## Production Deployment

### Build Multi-Container Image
```bash
docker-compose -f docker-compose.yml build
```

### Using Docker Stack (Swarm)
```bash
docker stack deploy -c docker-compose.yml devcloudx
```

### Health Checks
```bash
# Check API health
curl http://localhost:3000/api/health

# Check database status
docker-compose exec postgres pg_isready -U devcloudx
```

## API Endpoints

### Health Check
```bash
GET /api/health
```

### Get Services
```bash
GET /api/services
```

### Submit Contact Form
```bash
POST /api/contact
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "company": "Acme Corp",
  "service": "Cloud Migration",
  "message": "We need help with our migration"
}
```

### Get All Contacts (Development Only)
```bash
GET /api/admin/contacts
```

## Performance Monitoring

### Monitor Container Resources
```bash
docker stats
```

### Check Container Logs
```bash
# Real-time logs
docker-compose logs -f

# Last 100 lines
docker-compose logs --tail=100
```

## Backup and Restore

### Backup Database
```bash
docker-compose exec postgres pg_dump -U devcloudx devcloudx_db > backup.sql
```

### Restore Database
```bash
docker-compose exec -T postgres psql -U devcloudx devcloudx_db < backup.sql
```

## Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [PgAdmin Documentation](https://www.pgadmin.org/docs/)
- [Express.js Documentation](https://expressjs.com/)

## Support

For issues or questions:
- Email: info@devcloudx.com
- GitHub Issues: [Your Repository]

---

**Happy containerizing! 🐳**

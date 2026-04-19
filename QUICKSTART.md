# DevCloudX - Quick Start Guide

## ⚡ 5-Minute Setup

### For Windows Users (PowerShell)

```powershell
# 1. Open PowerShell in the project directory
cd C:\Users\abhis\Desktop\WebSite

# 2. Create environment file
Copy-Item .env.example .env

# 3. Start Docker containers
docker-compose up -d

# 4. Wait 10 seconds for database to initialize

# 5. Install dependencies
npm install

# 6. Start the server
npm start
```

Visit: http://localhost:3000

### For macOS/Linux Users

```bash
# 1. Navigate to project directory
cd WebSite

# 2. Create environment file
cp .env.example .env

# 3. Run setup script
chmod +x docker-setup.sh
./docker-setup.sh

# 4. Start the server
npm start
```

---

## 🎯 What's Running?

| Service | URL | Purpose |
|---------|-----|---------|
| **Website** | http://localhost:3000 | DevCloudX website |
| **PgAdmin** | http://localhost:5050 | Database management UI |
| **PostgreSQL** | localhost:5432 | Database server |

---

## 🔑 Default Credentials

```
PgAdmin:
  Email:    admin@devcloudx.com
  Password: admin123

Database:
  User:     devcloudx
  Password: devcloudx123
  Name:     devcloudx_db
```

---

## 📝 Basic Commands

### Start Services
```bash
docker-compose up -d
npm start
```

### Stop Services
```bash
docker-compose down
```

### View Logs
```bash
docker-compose logs -f
```

### Access Database (via psql)
```bash
docker-compose exec postgres psql -U devcloudx -d devcloudx_db
```

### Check All Contacts Submitted
```bash
curl http://localhost:3000/api/admin/contacts
```

---

## 🐛 Troubleshooting

### "Port 3000 already in use"
```powershell
# Find process using port
netstat -ano | findstr :3000

# Kill process (replace PID with actual ID)
taskkill /PID <PID> /F
```

### "Docker containers not starting"
```bash
# Check status
docker-compose ps

# View logs
docker-compose logs postgres

# Rebuild
docker-compose down -v
docker-compose up -d --build
```

### "Database connection failed"
```bash
# Restart database
docker-compose restart postgres

# Wait and try again
docker-compose logs postgres
```

---

## 📊 View Database in PgAdmin

1. Go to http://localhost:5050
2. Login: admin@devcloudx.com / admin123
3. Add new server:
   - Hostname: `postgres`
   - Username: `devcloudx`
   - Password: `devcloudx123`
4. Browse databases

---

## 🚀 API Quick Reference

### Test Health
```bash
curl http://localhost:3000/api/health
```

### Get Services
```bash
curl http://localhost:3000/api/services
```

### Submit Contact (Test)
```bash
curl -X POST http://localhost:3000/api/contact \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "company": "Test Corp",
    "service": "Cloud Migration",
    "message": "Test message"
  }'
```

---

## 📖 Full Documentation

- **Docker Setup**: See [DOCKER_SETUP.md](DOCKER_SETUP.md)
- **Project Info**: See [README.md](README.md)
- **Database Schema**: See [db/init.sql](db/init.sql)

---

## 🎓 Next Steps

1. ✅ Containers running
2. ✅ Website accessible
3. ⭐ Customize branding (edit HTML files)
4. ⭐ Modify database schema (edit db/init.sql)
5. ⭐ Add more features to API

---

**Questions?** Check DOCKER_SETUP.md or README.md for detailed information.

---

**Happy coding! 🚀**

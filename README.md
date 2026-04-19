# DevCloudX - Cloud Consulting Website

A modern, responsive Node.js-based website for DevCloudX consulting services featuring a professional UI/UX design with Docker-based PostgreSQL database.

## Features

- **Responsive Design**: Mobile-friendly layout that works on all devices
- **Modern UI**: Clean and professional interface with smooth animations
- **Service Pages**: Detailed information about consulting services
- **Contact Form**: Interactive contact form with database integration
- **Docker Database**: PostgreSQL database with Docker Compose setup
- **PgAdmin**: Web-based database management interface
- **Navigation**: Smooth scrolling and active link highlighting
- **Performance**: Optimized CSS and JavaScript for fast loading

## Project Structure

```
WebSite/
├── public/
│   ├── index.html          # Homepage
│   ├── services.html       # Services page
│   ├── contact.html        # Contact page
│   ├── css/
│   │   └── style.css       # Main stylesheet
│   └── js/
│       └── main.js         # JavaScript functionality
├── db/
│   └── init.sql            # Database initialization script
├── package.json            # Node.js dependencies
├── server.js               # Express server with database
├── docker-compose.yml      # Docker Compose configuration
├── Dockerfile              # Node.js Docker image
├── .env.example            # Environment variables example
├── DOCKER_SETUP.md         # Docker setup guide
└── README.md               # This file
```

## Getting Started

### Option 1: Quick Start with Docker (Recommended)

#### Prerequisites
- Docker Desktop installed ([Download](https://www.docker.com/products/docker-desktop))

#### Steps
1. Navigate to the project directory:
   ```bash
   cd C:\Users\abhis\Desktop\WebSite
   ```

2. Create `.env` file from template:
   ```powershell
   Copy-Item .env.example .env
   ```

3. Start Docker containers:
   ```bash
   docker-compose up -d
   ```

4. Install Node.js dependencies:
   ```bash
   npm install
   ```

5. Start the server:
   ```bash
   npm start
   ```

6. Access the website:
   - 🌐 **Website**: http://localhost:3000
   - 🗄️ **PgAdmin**: http://localhost:5050 (admin@devcloudx.com / admin123)

**For detailed Docker setup, see [DOCKER_SETUP.md](DOCKER_SETUP.md)**

### Option 2: Local Setup (Without Docker)

#### Prerequisites
- Node.js (v14 or higher)
- npm (comes with Node.js)
- PostgreSQL installed locally

#### Steps
1. Navigate to the project directory:
   ```bash
   cd C:\Users\abhis\Desktop\WebSite
   ```

2. Create `.env` file:
   ```powershell
   Copy-Item .env.example .env
   ```

3. Update `.env` with your local PostgreSQL credentials:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   ```

4. Initialize the database by running `db/init.sql` in your PostgreSQL client

5. Install dependencies:
   ```bash
   npm install
   ```

6. Start the server:
   ```bash
   npm start
   ```

The server will be running at `http://localhost:3000`

## Pages

- **Home** (`http://localhost:3000/`) - Landing page with services overview
- **Services** (`http://localhost:3000/services`) - Detailed service descriptions
- **Contact** (`http://localhost:3000/contact`) - Contact form and information

## Technologies Used

- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL (Docker-based)
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Container**: Docker & Docker Compose
- **Database Admin**: PgAdmin
- **Icons**: Font Awesome
- **Styling**: Custom CSS with modern features (Flexbox, Grid, Animations)

## Features Implemented

### Pages
- ✅ Responsive homepage with hero section
- ✅ Services overview page with detailed service information
- ✅ Contact page with contact form and business information
- ✅ Professional footer with links and social media

### Functionality
- ✅ Smooth navigation and scrolling
- ✅ Mobile hamburger menu
- ✅ Contact form submission with database storage
- ✅ Active navigation link highlighting
- ✅ Fade-in animations for elements
- ✅ Floating card animations
- ✅ Button hover effects

### Database
- ✅ PostgreSQL with Docker Compose
- ✅ Automated database initialization
- ✅ Contact submissions stored in database
- ✅ Services management in database
- ✅ Client and project tracking tables
- ✅ Performance indexes on common queries

### Design
- ✅ Modern gradient backgrounds
- ✅ Professional color scheme
- ✅ Smooth transitions and animations
- ✅ Fully responsive layout
- ✅ Mobile-first approach

## API Endpoints

### GET /api/health
Health check endpoint to verify service and database status.

```bash
curl http://localhost:3000/api/health
```

### GET /api/services
Retrieve all active services from the database.

```bash
curl http://localhost:3000/api/services
```

### POST /api/contact
Submit a contact form and save to database.

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "company": "Acme Corp",
  "service": "Cloud Migration",
  "message": "Your message here"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Thank you for your message! We'll get back to you soon.",
  "id": 1
}
```

### GET /api/admin/contacts (Development)
Retrieve all contact submissions.

```bash
curl http://localhost:3000/api/admin/contacts
```

## Database Schema

### contacts
Stores website inquiry submissions
- id (Primary Key)
- name
- email
- company
- service
- message
- created_at
- updated_at

### services
Service offerings
- id (Primary Key)
- name
- description
- icon
- is_active
- created_at
- updated_at

### inquiries
Support inquiries
- id (Primary Key)
- email
- subject
- message
- status
- created_at
- updated_at

### clients
Client information
- id (Primary Key)
- name
- email
- company
- phone
- status
- created_at
- updated_at

### projects
Client projects
- id (Primary Key)
- client_id (Foreign Key)
- title
- description
- service_type
- status
- start_date
- end_date
- created_at
- updated_at

## Docker Commands

```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# View logs
docker-compose logs -f

# Restart services
docker-compose restart

# Check status
docker-compose ps

# Access PostgreSQL
docker-compose exec postgres psql -U devcloudx -d devcloudx_db
```

## Environment Variables

See `.env.example` for all available options:

```env
PORT=3000
NODE_ENV=development

DB_USER=devcloudx
DB_PASSWORD=devcloudx123
DB_NAME=devcloudx_db
DB_HOST=postgres
DB_PORT=5432

PGADMIN_EMAIL=admin@devcloudx.com
PGADMIN_PASSWORD=admin123
```

## Customization

### Change Company Information
- `public/index.html` - Change company name and details
- `public/services.html` - Update services description
- `public/contact.html` - Update contact information

### Modify Colors
Edit CSS variables in `public/css/style.css`:
```css
:root {
  --primary-color: #0066ff;
  --secondary-color: #00d4ff;
  --dark-color: #0a1428;
  --light-color: #f8f9fa;
}
```

### Database Customization
Edit `db/init.sql` to modify:
- Table structure
- Initial data
- Indexes
- Relationships

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers

## Performance Tips

- All assets are optimized
- CSS is minified and efficient
- JavaScript uses vanilla ES6+ for better performance
- Images are served as SVG icons via Font Awesome
- Database queries use indexes for fast lookups
- Docker containers are lightweight and optimized

## Troubleshooting

### Docker Issues
See [DOCKER_SETUP.md](DOCKER_SETUP.md) for Docker-specific troubleshooting

### Database Connection Failed
```bash
# Check if database is running
docker-compose ps

# Verify database is ready
docker-compose logs postgres
```

### Port Already in Use
Change port in `.env` or kill the process using the port

## Future Enhancements

- Blog section with CMS integration
- Team member profiles
- Portfolio/case studies section
- Newsletter subscription
- Live chat support
- Multi-language support
- SEO optimization
- Google Analytics integration
- Email notifications for inquiries
- Advanced reporting dashboard

## License

MIT License - Feel free to use this template for commercial or personal projects

## Support

For support or questions:
- Email: info@devcloudx.com
- Documentation: See [DOCKER_SETUP.md](DOCKER_SETUP.md) for Docker setup

---

**Made with ❤️ for DevCloudX | Powered by Node.js and PostgreSQL**

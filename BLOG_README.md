# 📝 Tech Blog Platform

A modern, markdown-based blog platform for sharing insights on **DevOps**, **Cloud**, **AI**, and **Automation**.

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Server
```bash
npm start
```

The blog will be available at: `http://localhost:3000`

### 3. Write Your First Post

#### Option A: Using the Write Interface
1. Go to `http://localhost:3000/write`
2. Fill in the article metadata (title, author, category, etc.)
3. Write your article in Markdown format
4. Copy the generated markdown
5. Save it as a `.md` file in the `blog/posts/` directory

#### Option B: Create Markdown Directly
Create a new file in `blog/posts/` with the following structure:

```markdown
---
title: "Your Article Title"
author: "Your Name"
date: "YYYY-MM-DD"
category: "DevOps"
excerpt: "A brief summary of your article"
tags: ["tag1", "tag2", "tag3"]
slug: "your-article-slug"
---

# Your Article Content

Your markdown content here...
```

## 📁 Blog Structure

```
blog/
├── posts/
│   ├── getting-started-with-devops.md
│   ├── kubernetes-best-practices.md
│   ├── ai-and-automation.md
│   └── your-post.md
```

## 🏷️ Categories

The blog supports the following categories:
- **DevOps** - CI/CD, Automation, Infrastructure
- **DevSecOps** - Security in DevOps, Container Security
- **Cloud** - Cloud Architecture, Cloud Services
- **AI** - Artificial Intelligence, Machine Learning
- **Automation** - Automation Tools, Workflow Automation

## 📝 Markdown Guide

### Headings
```markdown
# Heading 1
## Heading 2
### Heading 3
```

### Text Formatting
```markdown
**bold text**
*italic text*
***bold and italic***
```

### Links
```markdown
[Link Text](https://example.com)
```

### Code
```markdown
Inline code: `npm install`

Code block:
\`\`\`javascript
console.log('Hello World');
\`\`\`
```

### Lists
```markdown
- Item 1
- Item 2
  - Nested item
  
1. Numbered item 1
2. Numbered item 2
```

### Blockquotes
```markdown
> This is a blockquote
> It can span multiple lines
```

### Images
```markdown
![Alt text](https://example.com/image.jpg)
```

## 🌐 Pages

### Homepage (`/`)
- Lists all blog posts
- Filter by category
- Shows post excerpt, author, date, and tags

### Individual Post (`/post/:slug`)
- Full article content
- Post metadata (author, date, category)
- Navigation back to blog

### Category (`/category/:category`)
- Shows all posts in a specific category
- Filtered view for easy browsing

### Write Article (`/write`)
- Markdown editor for creating new posts
- Live preview feature
- Auto-generates frontmatter
- Copies markdown to clipboard

## 🔧 Project Structure

```
website/
├── blog/
│   └── posts/              # Markdown blog posts
├── public/
│   ├── blog.html          # Blog homepage
│   ├── post.html          # Individual post page
│   ├── category.html      # Category page
│   ├── write.html         # Write/admin page
│   ├── css/
│   │   └── style.css      # Styling
│   └── js/
│       └── main.js        # JavaScript functionality
├── server.js              # Express server
├── package.json           # Dependencies
└── db/
    └── init.sql           # Database schema (optional)
```

## 📦 Dependencies

- **express** - Web framework
- **marked** - Markdown parser
- **gray-matter** - YAML frontmatter parser
- **pg** - PostgreSQL client (optional, for future features)
- **dotenv** - Environment variables

## 🎨 Customization

### Colors
Edit `public/css/style.css` to change the primary color from `#667eea` to your preferred color.

### Blog Info
Update the homepage header in `public/blog.html` to match your blog name and description.

### Categories
To add new categories:
1. Update the `<select>` in `public/write.html`
2. The categories will automatically appear on the homepage

## 📱 Features

✅ **Responsive Design** - Works on desktop, tablet, and mobile
✅ **Markdown Support** - Write posts in Markdown format
✅ **Category Filtering** - Organize posts by topic
✅ **Tag System** - Tag your posts for better discoverability
✅ **Live Preview** - See how your post looks before publishing
✅ **Fast Loading** - Static file serving for performance
✅ **SEO Friendly** - Clean URLs and metadata

## 🚀 Deployment

### Docker
```bash
# Build and run with Docker
docker-compose up -d
```

### Manual Deployment
```bash
# Install dependencies
npm install

# Start server
npm start
```

The server runs on port 3000 by default. Set the `PORT` environment variable to change it.

## 📝 Example Blog Post

```markdown
---
title: "Mastering Docker for DevOps"
author: "John Doe"
date: "2026-04-19"
category: "DevOps"
excerpt: "Learn Docker best practices and how to containerize your applications"
tags: ["docker", "containers", "devops"]
slug: "docker-devops-guide"
---

# Mastering Docker for DevOps

Docker revolutionized how we build and deploy applications...

## What is Docker?

Docker is a containerization platform that allows you to package your applications...
```

## 🤝 Contributing

To add a new post:
1. Create a `.md` file in `blog/posts/`
2. Follow the frontmatter format
3. Write your article in Markdown
4. The post will automatically appear on the homepage

## 📞 Support

For issues or questions:
- Check the blog posts for common solutions
- Review the Markdown guide above
- Edit the post files directly in the `blog/posts/` directory

## 📄 License

MIT License - Feel free to use and modify as needed.

---

**Happy blogging! 📝**

Start sharing your knowledge today!

const express = require('express');
const path = require('path');
const fs = require('fs');
const { marked } = require('marked');
const matter = require('gray-matter');
const crypto = require('crypto');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const BLOG_DIR = path.join(__dirname, 'blog', 'posts');
const WRITERS_FILE = path.join(__dirname, 'data', 'writers.json');

// Ensure data directory exists
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize writers file if it doesn't exist
if (!fs.existsSync(WRITERS_FILE)) {
  fs.writeFileSync(WRITERS_FILE, JSON.stringify([], null, 2));
}

// Middleware
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// Writer management helper functions
const writerHelpers = {
  getWriters: () => {
    try {
      return JSON.parse(fs.readFileSync(WRITERS_FILE, 'utf-8'));
    } catch {
      return [];
    }
  },

  saveWriters: (writers) => {
    fs.writeFileSync(WRITERS_FILE, JSON.stringify(writers, null, 2));
  },

  findWriter: (email) => {
    const writers = writerHelpers.getWriters();
    return writers.find(w => w.email === email);
  },

  addWriter: (email, expertise) => {
    const writers = writerHelpers.getWriters();
    if (writerHelpers.findWriter(email)) {
      return null; // Already exists
    }
    // Auto-generate password from email hash
    const autoPassword = crypto.createHash('sha256').update(email + Date.now()).digest('hex').substring(0, 12);
    const passwordHash = crypto.createHash('sha256').update(autoPassword).digest('hex');
    
    const newWriter = {
      email,
      expertise,
      status: 'approved', // Auto-approve on signup
      passwordHash: passwordHash,
      createdAt: new Date().toISOString()
    };
    writers.push(newWriter);
    writerHelpers.saveWriters(writers);
    return { writer: newWriter, password: autoPassword }; // Return password for immediate login
  },

  approveWriter: (email, password) => {
    const writers = writerHelpers.getWriters();
    const writer = writers.find(w => w.email === email);
    if (!writer) return null;

    writer.status = 'approved';
    writer.passwordHash = crypto.createHash('sha256').update(password).digest('hex');
    writerHelpers.saveWriters(writers);
    return writer;
  },

  rejectWriter: (email) => {
    const writers = writerHelpers.getWriters();
    const writer = writers.find(w => w.email === email);
    if (!writer) return null;

    writer.status = 'rejected';
    writerHelpers.saveWriters(writers);
    return writer;
  },

  resetWriter: (email) => {
    const writers = writerHelpers.getWriters();
    const writer = writers.find(w => w.email === email);
    if (!writer) return null;

    writer.status = 'pending';
    writer.passwordHash = null;
    writerHelpers.saveWriters(writers);
    return writer;
  },

  validatePassword: (email, password) => {
    const writer = writerHelpers.findWriter(email);
    if (!writer) return false;
    if (!writer.passwordHash) return false; // No password set yet

    const hash = crypto.createHash('sha256').update(password).digest('hex');
    return writer.passwordHash === hash;
  },

  generateToken: (email) => {
    // Simple token: base64 encoded email + timestamp
    return Buffer.from(`${email}:${Date.now()}`).toString('base64');
  },

  verifyToken: (token) => {
    try {
      const decoded = Buffer.from(token, 'base64').toString('utf-8');
      const [email] = decoded.split(':');
      const writer = writerHelpers.findWriter(email);
      return writer ? email : null; // Any registered user can write
    } catch {
      return null;
    }
  }
};

// Authentication middleware
const requireAuth = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ error: 'Please login to write articles', redirect: '/signup' });
  }

  const email = writerHelpers.verifyToken(token);
  if (!email) {
    return res.status(401).json({ error: 'Invalid or expired token', redirect: '/signup' });
  }

  req.writer = { email };
  next();
};

// Blog helper functions
const blog = {
  getAllPosts: async () => {
    try {
      const files = fs.readdirSync(BLOG_DIR).filter(f => f.endsWith('.md'));
      const posts = files.map(file => {
        const filePath = path.join(BLOG_DIR, file);
        const content = fs.readFileSync(filePath, 'utf-8');
        const { data, content: body } = matter(content);
        return {
          ...data,
          content: body,
          filename: file,
          slug: file.replace('.md', '')
        };
      });
      // Sort by date (newest first)
      return posts.sort((a, b) => new Date(b.date) - new Date(a.date));
    } catch (error) {
      console.error('Error reading blog posts:', error);
      return [];
    }
  },
  
  getPostBySlug: async (slug) => {
    try {
      const filePath = path.join(BLOG_DIR, `${slug}.md`);
      if (!fs.existsSync(filePath)) return null;
      
      const content = fs.readFileSync(filePath, 'utf-8');
      const { data, content: body } = matter(content);
      
      return {
        ...data,
        html: marked(body),
        slug: slug
      };
    } catch (error) {
      console.error('Error reading blog post:', error);
      return null;
    }
  },
  
  getPostsByCategory: async (category) => {
    try {
      const posts = await blog.getAllPosts();
      return posts.filter(post => post.category && post.category.toLowerCase() === category.toLowerCase());
    } catch (error) {
      console.error('Error filtering posts:', error);
      return [];
    }
  },
  
  getAllCategories: async () => {
    try {
      const posts = await blog.getAllPosts();
      const categories = [...new Set(posts.map(p => p.category).filter(Boolean))];
      return categories.sort();
    } catch (error) {
      console.error('Error getting categories:', error);
      return [];
    }
  }
};

// Routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'blog.html'));
});

app.get('/post/:slug', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'post.html'));
});

app.get('/category/:category', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'category.html'));
});

app.get('/write', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'write.html'));
});

app.get('/signup', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'signup.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// API Routes
// Blog API endpoints
app.get('/api/posts', async (req, res) => {
  try {
    const posts = await blog.getAllPosts();
    res.json(posts.map(post => ({
      title: post.title,
      author: post.author,
      date: post.date,
      category: post.category,
      excerpt: post.excerpt,
      tags: post.tags,
      slug: post.slug
    })));
  } catch (error) {
    console.error('Error fetching posts:', error);
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
});

app.get('/api/posts/:slug', async (req, res) => {
  try {
    const post = await blog.getPostBySlug(req.params.slug);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    res.json(post);
  } catch (error) {
    console.error('Error fetching post:', error);
    res.status(500).json({ error: 'Failed to fetch post' });
  }
});

app.get('/api/categories', async (req, res) => {
  try {
    const categories = await blog.getAllCategories();
    res.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

app.get('/api/category/:category', async (req, res) => {
  try {
    const posts = await blog.getPostsByCategory(req.params.category);
    res.json(posts.map(post => ({
      title: post.title,
      author: post.author,
      date: post.date,
      category: post.category,
      excerpt: post.excerpt,
      tags: post.tags,
      slug: post.slug
    })));
  } catch (error) {
    console.error('Error fetching category posts:', error);
    res.status(500).json({ error: 'Failed to fetch category posts' });
  }
});

// Writer Authentication Endpoints
// Writer signup endpoint
app.post('/api/writers/signup', (req, res) => {
  const { email, expertise } = req.body;

  if (!email || !expertise) {
    return res.status(400).json({ error: 'Email and expertise required' });
  }

  // Basic email validation
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }

  try {
    const result = writerHelpers.addWriter(email, expertise);
    if (!result) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Generate token for immediate access
    const token = writerHelpers.generateToken(email);

    res.status(201).json({
      message: 'Welcome! You can now write articles.',
      token: token,
      email: email,
      redirect: '/write'
    });
  } catch (error) {
    res.status(500).json({ error: 'Signup failed' });
  }
});

// Writer login endpoint
app.post('/api/writers/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  try {
    const writer = writerHelpers.findWriter(email);

    if (!writer) {
      return res.status(401).json({ error: 'Email not registered' });
    }

    if (!writerHelpers.validatePassword(email, password)) {
      return res.status(401).json({ error: 'Invalid password' });
    }

    const token = writerHelpers.generateToken(email);
    res.json({
      token,
      email: writer.email,
      expertise: writer.expertise,
      message: 'Login successful'
    });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

// Publish article endpoint (requires authentication)
app.post('/api/articles/publish', requireAuth, (req, res) => {
  const { title, author, category, excerpt, tags, content } = req.body;

  if (!title || !category || !content) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    // Generate slug from title
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    // Create markdown with frontmatter
    const date = new Date().toISOString().split('T')[0];
    const tagArray = Array.isArray(tags) ? tags : (tags || '').split(',').map(t => t.trim());

    const markdown = `---
title: "${title.replace(/"/g, '\\"')}"
author: "${author || req.writer.email}"
date: "${date}"
category: "${category}"
excerpt: "${excerpt.replace(/"/g, '\\"')}"
tags: [${tagArray.map(t => `"${t}"`).join(', ')}]
slug: "${slug}"
---

${content}`;

    // Save file
    const filePath = path.join(BLOG_DIR, `${slug}.md`);
    fs.writeFileSync(filePath, markdown);

    res.status(201).json({
      message: 'Article published successfully!',
      slug,
      url: `/post/${slug}`
    });
  } catch (error) {
    console.error('Error publishing article:', error);
    res.status(500).json({ error: 'Failed to publish article' });
  }
});

// Admin Endpoints
// Get all writers (admin only)
app.get('/api/admin/writers', (req, res) => {
  try {
    // Simple check - in production, use proper admin authentication
    const writers = writerHelpers.getWriters();
    res.json(writers.map(w => ({
      email: w.email,
      name: w.name,
      expertise: w.expertise,
      status: w.status,
      createdAt: w.createdAt
    })));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch writers' });
  }
});

// Approve writer (admin only)
app.post('/api/admin/writers/approve', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  try {
    const writer = writerHelpers.approveWriter(email, password);
    if (!writer) {
      return res.status(404).json({ error: 'Writer not found' });
    }

    res.json({
      message: 'Writer approved successfully',
      writer: {
        email: writer.email,
        name: writer.name,
        status: writer.status
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to approve writer' });
  }
});

// Reject writer (admin only)
app.post('/api/admin/writers/reject', (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email required' });
  }

  try {
    const writer = writerHelpers.rejectWriter(email);
    if (!writer) {
      return res.status(404).json({ error: 'Writer not found' });
    }

    res.json({
      message: 'Writer rejected',
      writer: {
        email: writer.email,
        status: writer.status
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to reject writer' });
  }
});

// Reset writer status (admin only)
app.post('/api/admin/writers/reset', (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email required' });
  }

  try {
    const writer = writerHelpers.resetWriter(email);
    if (!writer) {
      return res.status(404).json({ error: 'Writer not found' });
    }

    res.json({
      message: 'Writer status reset to pending',
      writer: {
        email: writer.email,
        status: writer.status
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to reset writer' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Blog platform is running' });
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`\n╔════════════════════════════════════════╗`);
  console.log(`║  📝 TECH BLOG - Server Running        ║`);
  console.log(`║  http://localhost:${PORT}                      ║`);
  console.log(`║  📖 Blog: http://localhost:${PORT}               ║`);
  console.log(`║  ✍️  Write: http://localhost:${PORT}/write            ║`);
  console.log(`║  Environment: ${process.env.NODE_ENV || 'development'}         ║`);
  console.log(`╚════════════════════════════════════════╝\n`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

// Hamburger Menu Toggle
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

if (hamburger) {
  hamburger.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    hamburger.classList.toggle('active');
  });

  // Close menu when a link is clicked
  document.querySelectorAll('.nav-menu a').forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('active');
      hamburger.classList.remove('active');
    });
  });
}

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// Contact Form Submission
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
      name: document.getElementById('name').value,
      email: document.getElementById('email').value,
      message: document.getElementById('message').value
    };

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      const messageDiv = document.getElementById('formMessage');

      if (response.ok) {
        messageDiv.className = 'success-message';
        messageDiv.textContent = 'Thank you for your message! We\'ll get back to you soon.';
        contactForm.reset();
      } else {
        messageDiv.className = 'error-message';
        messageDiv.textContent = data.error || 'Failed to send message. Please try again.';
      }

      messageDiv.style.display = 'block';
      
      // Hide message after 5 seconds
      setTimeout(() => {
        messageDiv.style.display = 'none';
      }, 5000);
    } catch (error) {
      console.error('Error:', error);
      const messageDiv = document.getElementById('formMessage');
      messageDiv.className = 'error-message';
      messageDiv.textContent = 'An error occurred. Please try again later.';
      messageDiv.style.display = 'block';
    }
  });
}

// Button interactions
document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('mouseenter', function() {
    this.style.transform = 'translateY(-2px)';
  });

  btn.addEventListener('mouseleave', function() {
    this.style.transform = 'translateY(0)';
  });
});

// Active navigation link highlighting
function activateNavLink() {
  const currentLocation = location.pathname;
  const links = document.querySelectorAll('.nav-menu a');

  links.forEach(link => {
    let href = link.getAttribute('href');
    
    if (href === currentLocation) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

// Call on page load
activateNavLink();

// Intersection Observer for fade-in animations
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver(function(entries) {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

// Observe service cards
document.querySelectorAll('.service-card').forEach(card => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(20px)';
  card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  observer.observe(card);
});

// Observe stat items
document.querySelectorAll('.stat-item').forEach(item => {
  item.style.opacity = '0';
  item.style.transform = 'translateY(20px)';
  item.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  observer.observe(item);
});

// Get Started button action
document.querySelectorAll('button:contains("Get Started")').forEach(btn => {
  btn.addEventListener('click', () => {
    const contactSection = document.querySelector('.contact-section');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// Dynamic button handling for Get Started
const getStartedBtn = Array.from(document.querySelectorAll('.btn-primary')).find(btn => btn.textContent.includes('Get Started'));
if (getStartedBtn) {
  getStartedBtn.addEventListener('click', () => {
    window.location.href = '/contact';
  });
}

// Add counter animation for stats
function animateCounters() {
  const counters = document.querySelectorAll('.stat-number');
  
  counters.forEach(counter => {
    const updateCount = () => {
      const target = parseInt(counter.textContent);
      const increment = target / 100;
      let count = 0;

      const timer = setInterval(() => {
        count += increment;
        if (count >= target) {
          counter.textContent = counter.textContent;
          clearInterval(timer);
        } else {
          counter.textContent = Math.ceil(count);
        }
      }, 30);
    };

    // Trigger animation when element is in viewport
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        updateCount();
        observer.unobserve(counter);
      }
    });

    observer.observe(counter);
  });
}

// Call counter animation on page load
document.addEventListener('DOMContentLoaded', animateCounters);

console.log('DevCloudX - Website loaded successfully!');

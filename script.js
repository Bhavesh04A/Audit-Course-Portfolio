/* ============================================
   script.js – Portfolio JavaScript
   ============================================ */

'use strict';

/* ---- Utility ---- */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ==========================================================
   1. ANIMATED PARTICLE / GRID CANVAS BACKGROUND
   ========================================================== */
(function initCanvas() {
  const canvas = $('#bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, particles;

  function resize() {
    w = canvas.width  = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }

  function createParticles(count = 80) {
    return Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.5 + 0.3,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      alpha: Math.random() * 0.5 + 0.1,
    }));
  }

  const CONNECTION_DIST = 130;
  const COLORS = ['139,92,246', '99,102,241', '34,211,238'];

  function draw() {
    ctx.clearRect(0, 0, w, h);

    // Move & draw particles
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h;
      if (p.y > h) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      ctx.fillStyle = `rgba(${color}, ${p.alpha})`;
      ctx.fill();
    }

    // Draw connecting lines
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONNECTION_DIST) {
          const alpha = (1 - dist / CONNECTION_DIST) * 0.15;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(139,92,246,${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(draw);
  }

  resize();
  particles = createParticles();
  draw();

  window.addEventListener('resize', () => {
    resize();
    particles = createParticles();
  });
})();

/* ==========================================================
   2. STICKY NAVBAR
   ========================================================== */
(function initNavbar() {
  const navbar = $('#navbar');
  if (!navbar) return;

  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ==========================================================
   3. MOBILE NAV TOGGLE
   ========================================================== */
(function initMobileNav() {
  const toggle = $('#nav-toggle');
  const links  = $('#nav-links');
  if (!toggle || !links) return;

  toggle.addEventListener('click', () => {
    const isOpen = links.classList.toggle('open');
    toggle.classList.toggle('open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  // Close on link click
  $$('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      links.classList.remove('open');
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (!toggle.contains(e.target) && !links.contains(e.target)) {
      links.classList.remove('open');
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
})();

/* ==========================================================
   4. ACTIVE NAV LINK ON SCROLL (Intersection Observer)
   ========================================================== */
(function initActiveNav() {
  const sections = $$('section[id]');
  const navLinks = $$('.nav-link');
  if (!sections.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          link.classList.toggle('active', link.dataset.section === id);
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(sec => observer.observe(sec));
})();

/* ==========================================================
   5. SECTION REVEAL (Intersection Observer)
   ========================================================== */
(function initReveal() {
  const reveals = $$('.reveal');
  if (!reveals.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  reveals.forEach(el => observer.observe(el));
})();

/* ==========================================================
   6. SKILL BAR ANIMATION
   ========================================================== */
(function initSkillBars() {
  const bars = $$('.bar-fill');
  if (!bars.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        const width = bar.dataset.width || '0';
        // Small delay so the card reveal animation finishes first
        setTimeout(() => {
          bar.style.width = width + '%';
        }, 200);
        observer.unobserve(bar);
      }
    });
  }, { threshold: 0.3 });

  bars.forEach(bar => observer.observe(bar));
})();

/* ==========================================================
   7. TYPED TEXT ANIMATION (Hero)
   ========================================================== */
(function initTyped() {
  const el = $('#typed-text');
  if (!el) return;

  const phrases = [
    'full-stack apps.',
    'MERN solutions.',
    'clean React UIs.',
    'REST APIs.',
    'scalable backends.',
  ];

  let phraseIdx = 0;
  let charIdx   = 0;
  let isDeleting = false;
  let delay = 90;

  function type() {
    const phrase = phrases[phraseIdx];

    if (isDeleting) {
      el.textContent = phrase.substring(0, charIdx - 1);
      charIdx--;
      delay = 50;
    } else {
      el.textContent = phrase.substring(0, charIdx + 1);
      charIdx++;
      delay = 90;
    }

    if (!isDeleting && charIdx === phrase.length) {
      isDeleting = true;
      delay = 1600; // pause at end
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      phraseIdx = (phraseIdx + 1) % phrases.length;
      delay = 400; // pause before next phrase
    }

    setTimeout(type, delay);
  }

  type();
})();

/* ==========================================================
   8. CONTACT FORM VALIDATION & SUBMISSION
   ========================================================== */
(function initContactForm() {
  const form = $('#contact-form');
  if (!form) return;

  const nameInput    = $('#form-name');
  const emailInput   = $('#form-email');
  const messageInput = $('#form-message');
  const successBanner = $('#form-success');
  const submitBtn    = $('#form-submit-btn');

  function showError(inputId, msg) {
    const errorEl = $(`#error-${inputId}`);
    const inputEl = $(`#form-${inputId}`);
    if (errorEl) errorEl.textContent = msg;
    if (inputEl) inputEl.style.borderColor = '#f87171';
  }

  function clearError(inputId) {
    const errorEl = $(`#error-${inputId}`);
    const inputEl = $(`#form-${inputId}`);
    if (errorEl) errorEl.textContent = '';
    if (inputEl) inputEl.style.borderColor = '';
  }

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  // Real-time validation
  nameInput?.addEventListener('input', () => {
    if (nameInput.value.trim().length >= 2) clearError('name');
  });

  emailInput?.addEventListener('input', () => {
    if (validateEmail(emailInput.value.trim())) clearError('email');
  });

  messageInput?.addEventListener('input', () => {
    if (messageInput.value.trim().length >= 10) clearError('message');
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();

    let valid = true;

    const name    = nameInput?.value.trim() || '';
    const email   = emailInput?.value.trim() || '';
    const message = messageInput?.value.trim() || '';

    clearError('name');
    clearError('email');
    clearError('message');

    if (name.length < 2) {
      showError('name', 'Please enter your full name (at least 2 characters).');
      valid = false;
    }

    if (!validateEmail(email)) {
      showError('email', 'Please enter a valid email address.');
      valid = false;
    }

    if (message.length < 10) {
      showError('message', 'Message must be at least 10 characters long.');
      valid = false;
    }

    if (!valid) return;

    // Simulate async submission
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18" aria-hidden="true" class="spin-icon"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
        Sending…
      `;
    }

    await new Promise(r => setTimeout(r, 1400));

    form.reset();
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22,2 15,22 11,13 2,9"/></svg>
        Send Message
      `;
    }
    if (successBanner) {
      successBanner.style.display = 'flex';
      setTimeout(() => {
        successBanner.style.display = 'none';
      }, 5000);
    }
  });
})();

/* ==========================================================
   9. FOOTER YEAR
   ========================================================== */
const yearEl = $('#footer-year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ==========================================================
   10. SMOOTH SCROLL POLYFILL for older browsers
   ========================================================== */
$$('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const targetId = anchor.getAttribute('href');
    if (targetId === '#') return;
    const target = $(targetId);
    if (!target) return;
    e.preventDefault();
    const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 70;
    const top  = target.getBoundingClientRect().top + window.scrollY - navH;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ==========================================================
   11. CARD TILT EFFECT (subtle 3D on project cards)
   ========================================================== */
(function initTilt() {
  const cards = $$('.project-card, .cert-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width  / 2;
      const cy = rect.top  + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width  / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      card.style.transform = `translateY(-6px) rotateX(${-dy * 4}deg) rotateY(${dx * 4}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transition = 'transform 0.5s cubic-bezier(0.4,0,0.2,1)';
      card.style.transform  = '';
      setTimeout(() => { card.style.transition = ''; }, 500);
    });
  });
})();

/* ==========================================================
   12. CSS SPIN ANIMATION for loading state
   ========================================================== */
(function addSpinStyle() {
  const s = document.createElement('style');
  s.textContent = `
    @keyframes spin { to { transform: rotate(360deg); } }
    .spin-icon { animation: spin 0.8s linear infinite; }
  `;
  document.head.appendChild(s);
})();

console.log('%c👨‍💻 Bhavesh Alawane Portfolio', 'color: #8b5cf6; font-weight: bold; font-size: 16px;');
console.log('%c Built with ❤️ using vanilla HTML, CSS & JS', 'color: #22d3ee; font-size: 12px;');

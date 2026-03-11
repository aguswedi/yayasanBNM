/* =============================================================
   YAYASAN BINA MADURA MANDIRI — script.js
   ============================================================= */

'use strict';

/* ─── THEME TOGGLE ──────────────────────────────────────────── */
const html      = document.documentElement;
const themeBtn  = document.getElementById('themeToggle');

// Apply saved theme on load
const savedTheme = localStorage.getItem('bmm-theme') || 'light';
html.setAttribute('data-theme', savedTheme);

themeBtn.addEventListener('click', () => {
  const next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  html.setAttribute('data-theme', next);
  localStorage.setItem('bmm-theme', next);
});

/* ─── NAVBAR SCROLL ─────────────────────────────────────────── */
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
  updateActiveNav();
}, { passive: true });

/* ─── HAMBURGER MENU ────────────────────────────────────────── */
const hamburger  = document.getElementById('hamburger');
const navLinks   = document.getElementById('navLinks');
const navOverlay = document.getElementById('navOverlay');

function closeMenu() {
  hamburger.classList.remove('open');
  navLinks.classList.remove('open');
  navOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

hamburger.addEventListener('click', () => {
  const isOpen = hamburger.classList.toggle('open');
  navLinks.classList.toggle('open', isOpen);
  navOverlay.classList.toggle('open', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

navOverlay.addEventListener('click', closeMenu);
navLinks.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', closeMenu);
});

/* ─── ACTIVE NAV ON SCROLL ──────────────────────────────────── */
function updateActiveNav() {
  const sectionIds = ['beranda', 'tentang', 'program', 'galeri', 'kontak'];
  const scrollY    = window.scrollY + 110;
  let current      = 'beranda';

  sectionIds.forEach(id => {
    const el = document.getElementById(id);
    if (el && el.offsetTop <= scrollY) current = id;
  });

  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
  });
}

/* ─── SMOOTH SCROLL ─────────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const href   = anchor.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - 70;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ─── COUNTER ANIMATION ─────────────────────────────────────── */
function animateCounter(el) {
  const target   = parseInt(el.getAttribute('data-target'), 10);
  const duration = 1800;
  const step     = target / (duration / 16);
  let current    = 0;

  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = Math.floor(current).toLocaleString('id-ID');
  }, 16);
}

/* ─── INTERSECTION OBSERVER — REVEAL ───────────────────────── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

// Auto-add reveal class to key sections
const revealSelectors = [
  '.tentang-visual',
  '.tentang-body',
  '.program-card',
  '.galeri-item',
  '.kontak-info',
  '.kontak-form',
  '.cta-text',
  '.cta-actions',
];

revealSelectors.forEach(selector => {
  document.querySelectorAll(selector).forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${i * 80}ms`;
    revealObserver.observe(el);
  });
});

/* ─── INTERSECTION OBSERVER — COUNTERS ─────────────────────── */
let countersStarted = false;

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !countersStarted) {
      countersStarted = true;
      document.querySelectorAll('.stat-num').forEach(el => animateCounter(el));
      counterObserver.disconnect();
    }
  });
}, { threshold: 0.5 });

const statsSection = document.querySelector('.hero-stats');
if (statsSection) counterObserver.observe(statsSection);

/* ─── GALERI FILTER ─────────────────────────────────────────── */
const filterBtns  = document.querySelectorAll('.filter-btn');
const galeriItems = document.querySelectorAll('.galeri-item');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    // Update active button
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.getAttribute('data-filter');

    galeriItems.forEach((item, i) => {
      const match = filter === 'semua' || item.getAttribute('data-cat') === filter;

      if (match) {
        item.classList.remove('hidden');
        // Staggered reveal
        setTimeout(() => {
          item.style.opacity = '1';
          item.style.transform = 'scale(1)';
        }, i * 40);
      } else {
        item.style.opacity = '0';
        item.style.transform = 'scale(0.94)';
        setTimeout(() => item.classList.add('hidden'), 300);
      }
    });
  });
});

/* ─── LIGHTBOX ──────────────────────────────────────────────── */
const lightbox        = document.getElementById('lightbox');
const lightboxContent = document.getElementById('lightboxContent');
const lightboxClose   = document.getElementById('lightboxClose');

galeriItems.forEach(item => {
  item.addEventListener('click', () => {
    const overlay = item.querySelector('.gi-overlay');
    const thumb   = item.querySelector('.gi-thumb');
    const emoji   = item.querySelector('.gi-emoji').textContent;
    const cat     = overlay.querySelector('.gi-cat').textContent;
    const title   = overlay.querySelector('h4').textContent;
    const desc    = overlay.querySelector('p').textContent;
    const bg      = thumb.style.background;

    lightboxContent.innerHTML = `
      <div class="lightbox-thumb" style="background:${bg}">
        <span style="font-size:80px;filter:drop-shadow(0 6px 16px rgba(0,0,0,.3))">${emoji}</span>
      </div>
      <div class="lightbox-body">
        <span class="gi-cat">${cat}</span>
        <h3>${title}</h3>
        <p>${desc}</p>
      </div>
    `;

    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  });
});

function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

lightboxClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', e => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeLightbox();
});

/* ─── CONTACT FORM ──────────────────────────────────────────── */
const form        = document.getElementById('kontakForm');
const formSuccess = document.getElementById('formSuccess');

form.addEventListener('submit', e => {
  e.preventDefault();

  const btn     = form.querySelector('.btn-primary');
  const btnText = btn.querySelector('.btn-text');
  const btnIcon = btn.querySelector('.btn-icon');

  btnText.textContent = 'Mengirim...';
  btnIcon.textContent = '⏳';
  btn.disabled = true;

  // Simulate async send (replace with real fetch() to backend/API)
  setTimeout(() => {
    form.reset();
    formSuccess.classList.add('show');
    btnText.textContent = 'Kirim Pesan';
    btnIcon.innerHTML   = '&rarr;';
    btn.disabled = false;

    setTimeout(() => formSuccess.classList.remove('show'), 6000);
  }, 1200);
});
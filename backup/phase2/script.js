/* script.js - Interactivity for the portfolio
   Features:
   - Mobile nav toggle
   - Section reveal on scroll (IntersectionObserver)
   - Project filters and search
   - Lazy load images (data-src)
   - Animate skill progress bars when visible
   - CV download button analytics hook (placeholder)
   - Contact form stub (client-side validation & example)
*/

/* ===================== DOM helpers ===================== */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

/* ========== DOM Elements ========== */
const yearEl = $('#year');
const navToggle = $('#nav-toggle');
const navList = $('#nav-list');
const sectionRevealEls = $$('.section-reveal');
const filterButtons = $$('.filter');
const projectGrid = $('#projects-grid');
const projectCards = $$('.project-card', projectGrid);
const searchInput = $('#project-search');
const lazyImages = $$('.lazy');
const progressBars = $$('.progress');
const skillPercents = $$('.skill-percent');
const contactForm = $('#contact-form');

/* ========== Init ========== */
document.addEventListener('DOMContentLoaded', () => {
  // year
  yearEl.textContent = new Date().getFullYear();

  // mobile nav
  navToggle?.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    navList.classList.toggle('show');
  });

  // Close nav after clicking a link (mobile)
  $$('#nav-list a').forEach(link => {
    link.addEventListener('click', () => {
      navList.classList.remove('show');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Section reveal (IntersectionObserver)
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  sectionRevealEls.forEach(el => revealObserver.observe(el));

  // Project filters
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      const filter = btn.getAttribute('data-filter');
      applyProjectFilter(filter, searchInput.value.trim());
    });
  });

  // Project search (simple debounce)
  let searchTimer;
  searchInput?.addEventListener('input', e => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      const active = $('.filter.active')?.getAttribute('data-filter') || 'all';
      applyProjectFilter(active, e.target.value.trim());
    }, 200);
  });

  // Lazy load images using IntersectionObserver
  const imgObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        const src = img.getAttribute('data-src');
        if (src) {
          img.src = src;
          img.removeAttribute('data-src');
          img.classList.remove('lazy');
        }
        imgObserver.unobserve(img);
      }
    });
  }, { rootMargin: '200px' });

  lazyImages.forEach(img => imgObserver.observe(img));

  // Animate progress bars when skills section enters view
  const skillsSection = $('#skills');
  if (skillsSection) {
    const skillsObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateSkills();
          skillsObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    skillsObserver.observe(skillsSection);
  }

  // Contact form (demo stub)
  contactForm?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    // Basic client-side validation — fields required via HTML attributes already
    const formData = new FormData(contactForm);
    // Example: to hook to a real backend, post to your endpoint here
    // fetch('/api/contact', { method:'POST', body: formData }).then(...)
    // For demo, display a friendly message
    alert('Thanks! This demo form does not connect to a backend. See script.js comments to integrate.');
    contactForm.reset();
  });

  // CV download analytics stub — if you want to track downloads
  $('#download-cv')?.addEventListener('click', () => {
    // Example: call analytics here
    // analytics.track('CV Downloaded', {source:'hero'});
    console.log('CV download triggered (demo).');
  });

});

/* ========== Functions ========== */

/* Filter and search projects */
function applyProjectFilter(filter = 'all', search = '') {
  const term = search.toLowerCase();
  projectCards.forEach(card => {
    const tags = card.getAttribute('data-tags') || '';
    const title = (card.querySelector('h3')?.textContent || '').toLowerCase();
    const desc = (card.querySelector('p')?.textContent || '').toLowerCase();
    const matchesFilter = filter === 'all' ? true : tags.split(/\s+/).includes(filter);
    const matchesSearch = term === '' ? true : (title.includes(term) || desc.includes(term));
    if (matchesFilter && matchesSearch) {
      card.style.display = '';
      card.setAttribute('aria-hidden', 'false');
    } else {
      card.style.display = 'none';
      card.setAttribute('aria-hidden', 'true');
    }
  });
}

/* Animate skill bars (reads data-percent from adjacent .skill-percent) */
function animateSkills(){
  skillPercents.forEach((el, idx) => {
    const pct = parseInt(el.getAttribute('data-percent'), 10) || 0;
    const bar = progressBars[idx];
    if (bar){
      // set custom property to animate via CSS transition
      bar.style.setProperty('--pct', pct + '%');
      // also update width directly (fallback)
      bar.style.width = pct + '%';
    }
  });
}

/* Accessibility: prefer reduced motion — stop JS animations if user requested reduced motion */
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (prefersReduced) {
  // Avoid repeating transitions or long animations
  document.documentElement.classList.add('reduced-motion');
}

/* ========== End of script ========== */

/*
  CUSTOMIZATION NOTES:
  - To connect contact form to a backend use fetch() to your endpoint or a service like Formspree/Netlify Forms.
  - For CV download analytics: replace console.log with an analytics SDK call.
  - To lazy-load background images, adapt the same IntersectionObserver pattern.
  - To add more projects: duplicate .project-card and update data-tags and images in assets/images/.
  - For more complex sliders, consider implementing a focused carousel with keyboard navigation.
*/

// ── Theme toggle (dark / light) ───────────────────────────────────────────────
// NOTE: html.light class is applied in <head> before paint (no flash).
// Here we just wire up the button to toggle it and persist the choice.
const themeToggle = document.getElementById('themeToggle');

themeToggle.addEventListener('click', () => {
  const isLight = document.documentElement.classList.toggle('light');
  localStorage.setItem('theme', isLight ? 'light' : 'dark');
});

// ── Explore card flip (tap-to-flip on touch devices) ──────────────────────────
// On hover-capable devices the CSS :hover flip is enough. On touch devices,
// the first tap flips the card to reveal details instead of navigating away
// immediately; a second tap on the (now-visible) link follows it.
if (window.matchMedia('(hover: none)').matches) {
  document.querySelectorAll('.explore-card').forEach(card => {
    card.querySelector('.explore-card-inner')?.addEventListener('click', e => {
      if (!card.classList.contains('is-flipped')) {
        e.preventDefault();
        document.querySelectorAll('.explore-card.is-flipped').forEach(c => { if (c !== card) c.classList.remove('is-flipped'); });
        card.classList.add('is-flipped');
      }
    });
  });
}

// ── Footer copyright year ─────────────────────────────────────────────────────
const copyrightYear = document.getElementById('copyrightYear');
if (copyrightYear) copyrightYear.textContent = new Date().getFullYear();

// ── Navbar scroll + mobile toggle ────────────────────────────────────────────
const navbar    = document.getElementById('navbar');
const navToggle = document.getElementById('navToggle');
const navLinks  = document.getElementById('navLinks');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
}, { passive: true });

navToggle.addEventListener('click', () => navbar.classList.toggle('open'));
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navbar.classList.remove('open')));

// ── Stat counter animation ────────────────────────────────────────────────────
// Animates any .stat-num with a data-target attribute when scrolled into view
function animateCounter(el, target, hasSup) {
  const sup      = hasSup ? el.querySelector('sup')?.outerHTML ?? '' : '';
  const duration = 1600;
  let startTime  = null;

  function step(ts) {
    if (!startTime) startTime = ts;
    const progress = Math.min((ts - startTime) / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    el.innerHTML   = Math.round(eased * target) + sup;
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

const counterObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    counterObs.unobserve(e.target);
    const el     = e.target;
    const target = parseInt(el.dataset.target);
    const hasSup = !!el.querySelector('sup');
    if (!isNaN(target)) animateCounter(el, target, hasSup);
  });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-num[data-target]').forEach(el => counterObs.observe(el));

// ── Carousel ─────────────────────────────────────────────────────────────────
(function initCarousel() {
  const track   = document.getElementById('carouselTrack');
  const dotsEl  = document.getElementById('carouselDots');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');
  if (!track) return;

  const slides = Array.from(track.children);
  let current  = 0;
  let autoTimer;
  let isDragging = false, dragStartX = 0, dragDelta = 0;

  function slidesVisible() {
    const w = track.parentElement.offsetWidth;
    if (w < 560) return 1;
    if (w < 900) return 2;
    return 3;
  }
  function maxIndex()   { return Math.max(0, slides.length - slidesVisible()); }
  function slideWidth() {
    const gap = 20, vis = slidesVisible();
    return (track.parentElement.offsetWidth - gap * (vis - 1)) / vis + gap;
  }

  function goTo(idx, animated = true) {
    current = Math.max(0, Math.min(idx, maxIndex()));
    if (!animated) track.style.transition = 'none';
    track.style.transform = `translateX(-${current * slideWidth()}px)`;
    if (!animated) requestAnimationFrame(() => { track.style.transition = ''; });
    updateDots(); updateBtns();
  }

  function buildDots() {
    dotsEl.innerHTML = '';
    for (let i = 0; i <= maxIndex(); i++) {
      const d = document.createElement('button');
      d.className = 'c-dot' + (i === current ? ' active' : '');
      d.setAttribute('aria-label', `Slide ${i + 1}`);
      d.addEventListener('click', () => { goTo(i); resetAuto(); });
      dotsEl.appendChild(d);
    }
  }
  function updateDots() { dotsEl.querySelectorAll('.c-dot').forEach((d,i) => d.classList.toggle('active', i === current)); }
  function updateBtns() { prevBtn.disabled = current === 0; nextBtn.disabled = current >= maxIndex(); }
  function resetAuto()  {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goTo(current >= maxIndex() ? 0 : current + 1), 4500);
  }

  prevBtn.addEventListener('click', () => { goTo(current - 1); resetAuto(); });
  nextBtn.addEventListener('click', () => { goTo(current + 1); resetAuto(); });

  track.addEventListener('mousedown',  e => { isDragging = true; dragStartX = e.clientX; dragDelta = 0; });
  window.addEventListener('mousemove', e => { if (isDragging) dragDelta = e.clientX - dragStartX; });
  window.addEventListener('mouseup',   () => {
    if (!isDragging) return; isDragging = false;
    if (dragDelta < -60) goTo(current + 1);
    else if (dragDelta > 60) goTo(current - 1);
    else goTo(current);
    resetAuto();
  });
  track.addEventListener('touchstart', e => { isDragging = true; dragStartX = e.touches[0].clientX; dragDelta = 0; }, { passive: true });
  track.addEventListener('touchmove',  e => { if (isDragging) dragDelta = e.touches[0].clientX - dragStartX; }, { passive: true });
  track.addEventListener('touchend',   () => {
    if (!isDragging) return; isDragging = false;
    if (dragDelta < -60) goTo(current + 1);
    else if (dragDelta > 60) goTo(current - 1);
    else goTo(current);
    resetAuto();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  { goTo(current - 1); resetAuto(); }
    if (e.key === 'ArrowRight') { goTo(current + 1); resetAuto(); }
  });

  window.addEventListener('resize', () => { buildDots(); goTo(current, false); });
  buildDots(); goTo(0, false); resetAuto();
})();

// ── Scroll reveal ─────────────────────────────────────────────────────────────
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.07, rootMargin: '0px 0px -28px 0px' });

[
  '.exp-card', '.ej-tab', '.venture-card', '.pcard', '.value-card', '.bv-item',
  '.edu-row', '.contact-row', '.skill-group', '.award-card',
  '.cert-card', '.pub-card', '.press-card',
  '.hero-actions', '.about-grid', '.board-inner',
  '.contact-layout', '.skills-layout', '.cred-layout',
].forEach(sel => {
  document.querySelectorAll(sel).forEach(el => { el.classList.add('reveal'); revealObs.observe(el); });
});

document.querySelectorAll('.ventures-grid, .board-value-grid, .awards-grid, .pub-grid').forEach(el => {
  el.classList.add('stagger'); revealObs.observe(el);
});

// ── Project card click-to-flip ────────────────────────────────────────────────
document.querySelectorAll('.pcard').forEach(card => {
  card.addEventListener('click', (e) => {
    if (e.target.closest('a, button')) return;
    card.classList.toggle('flipped');
  });
});

// ── Active nav highlight on scroll ───────────────────────────────────────────
const sections   = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

sections.forEach(section => {
  new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      navAnchors.forEach(a => {
        const isActive = a.getAttribute('href') === '#' + e.target.id;
        a.classList.toggle('nav-active', isActive);
      });
    });
  }, { rootMargin: '-40% 0px -55% 0px' }).observe(section);
});

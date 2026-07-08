
const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

// Smooth reveal animations similar to lightweight GSAP-style scroll entrance.
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('show');
      revealObserver.unobserve(entry.target);
    }
  });
}, {threshold: 0.12, rootMargin: '0px 0px -40px 0px'});
$$('.reveal').forEach((el, i) => {
  el.style.transitionDelay = `${Math.min(i % 8, 7) * 45}ms`;
  revealObserver.observe(el);
});

// Header nav active state and reading progress.
const progressBar = $('.progress span');
const navLinks = $$('.site-nav a');

// Get target sections safely. Some generated IDs contain characters like & that
// break document.querySelector('#id-with-&'), so getElementById is required here.
const sections = navLinks
  .map((a) => {
    const href = a.getAttribute('href') || '';
    if (!href.startsWith('#')) return null;
    try {
      return document.getElementById(decodeURIComponent(href.slice(1)));
    } catch (error) {
      return document.getElementById(href.slice(1));
    }
  })
  .filter(Boolean);
const topBtn = $('.to-top');
function onScroll(){
  const max = document.documentElement.scrollHeight - innerHeight;
  const pct = max > 0 ? (scrollY / max) * 100 : 0;
  if (progressBar) progressBar.style.width = `${pct}%`;
  topBtn?.classList.toggle('show', scrollY > 700);
  let current = sections[0]?.id;
  sections.forEach(sec => {
    if (sec.getBoundingClientRect().top <= 140) current = sec.id;
  });
  navLinks.forEach(a => {
    const href = a.getAttribute('href') || '';
    a.classList.toggle('active', href.slice(1) === current);
  });
}
addEventListener('scroll', onScroll, {passive:true});
onScroll();

// Mobile nav.
const navToggle = $('.nav-toggle');
const nav = $('.site-nav');
const navCheck = $('.nav-check');
const setNavOpen = (open) => {
  if (!nav || !navToggle) return;
  nav.classList.toggle('open', open);
  document.body.classList.toggle('nav-open', open);
  if (navCheck) navCheck.checked = open;
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
};
const isNavOpen = () => Boolean(nav?.classList.contains('open') || navCheck?.checked);
navToggle?.addEventListener('click', (event) => {
  // Prevent the label's default checkbox toggle from double-toggling when JS is active.
  event.preventDefault();
  event.stopPropagation();
  setNavOpen(!isNavOpen());
});
navToggle?.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    setNavOpen(!isNavOpen());
  }
});
navCheck?.addEventListener('change', () => setNavOpen(navCheck.checked));
navLinks.forEach(a => a.addEventListener('click', () => setNavOpen(false)));
document.addEventListener('click', (event) => {
  if (!isNavOpen()) return;
  if (nav?.contains(event.target) || navToggle?.contains(event.target)) return;
  setNavOpen(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setNavOpen(false);
});
addEventListener('resize', () => {
  if (innerWidth > 1100) setNavOpen(false);
}, {passive:true});

// Copy code buttons.
$$('.code-card').forEach(card => {
  const btn = $('.copy-btn', card);
  const code = $('pre.code code', card);
  btn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.innerText);
      const old = btn.textContent;
      btn.textContent = 'Copied';
      setTimeout(() => btn.textContent = old, 1400);
    } catch (err) {
      btn.textContent = 'Select & copy';
    }
  });
});

// Count-up hero number.
function animateCount(el){
  const target = Number(el.dataset.count || 0);
  const start = performance.now();
  const dur = 1200;
  function tick(now){
    const t = Math.min((now - start) / dur, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.round(target * eased).toLocaleString();
    if(t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
$$('[data-count]').forEach(animateCount);

// Soft cursor glow / parallax feel.
const glow = $('.cursor-glow');
addEventListener('pointermove', (e) => {
  if(!glow) return;
  glow.style.left = `${e.clientX}px`;
  glow.style.top = `${e.clientY}px`;
}, {passive:true});

// Tiny tilt on prompt cards for smooth motion.
$$('.prompt-card, .gallery-card, .requirement-card').forEach(card => {
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5;
    const y = (e.clientY - r.top) / r.height - .5;
    card.style.transform = `perspective(900px) rotateX(${-y * 3}deg) rotateY(${x * 4}deg) translateY(-4px)`;
  });
  card.addEventListener('pointerleave', () => card.style.transform = '');
});

topBtn?.addEventListener('click', () => scrollTo({top:0, behavior:'smooth'}));

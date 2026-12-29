const menu = document.querySelector('.menu');
const nav = document.querySelector('#navigation');
const header = document.querySelector('.site-header');
document.querySelector('[data-year]').textContent = new Date().getFullYear();

// Directory URLs work on GitHub Pages. Local file previews need the filename.
if (location.protocol === 'file:') {
  for (const link of document.querySelectorAll('a[href]')) {
    if (link.protocol === 'file:' && link.pathname.endsWith('/')) {
      link.pathname += 'index.html';
    }
  }
}

function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}

menu.addEventListener('click', () => {
  const opening = !nav.classList.contains('open');
  setMenu(opening);
  if (opening) nav.querySelector('a').focus({ preventScroll: true });
});

document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
matchMedia('(max-width: 860px)').addEventListener('change', () => setMenu(false));

// Only the portfolio has section links within the current document.
const sections = [...document.querySelectorAll('main > section[id]')];
const links = [...nav.querySelectorAll('a[href^="#"]')];
if (links.length && 'IntersectionObserver' in window) {
  // Watch the upper third of the viewport without measuring every section on scroll.
  let observer;
  function watchSections() {
    observer?.disconnect();
    const visible = new Set();
    const bottom = Math.round(window.innerHeight * .65);
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      const active = sections.filter(section => visible.has(section)).at(-1);
      if (!active) return;
      updateLinks(active.id);
    }, { rootMargin: `0px 0px -${bottom}px` });
    sections.forEach(section => observer.observe(section));
  }

  function updateLinks(active) {
    for (const link of links) {
      if (link.hash === '#' + active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  window.addEventListener('resize', watchSections);
  watchSections();
}

// Use the same distance in SVG units for the tail and the last visible dash.
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const flight = document.querySelector('#flight');
if (flight && motion.matches) {
  const plane = document.querySelector('.plane');
  // Measure a detached path so drawing a frame never invalidates the geometry we read.
  const route = flight.cloneNode();
  const length = route.getTotalLength();
  const tail = route.getPointAtLength(length);
  const pattern = flight.getAttribute('stroke-dasharray');
  const [dash, gap] = pattern.split(' ').map(Number);

  // Sample across the point so the tangent stays defined at both ends.
  function heading(distance) {
    const before = route.getPointAtLength(Math.max(0, distance - 1));
    const after = route.getPointAtLength(Math.min(length, distance + 1));
    return Math.atan2(after.y - before.y, after.x - before.x) * 180 / Math.PI;
  }

  const finalHeading = heading(length);
  let previous;
  let elapsed = 0;

  function drawFlight(now) {
    // Don't jump across the loop after a slow frame during page load.
    elapsed += Math.min(34, now - (previous ?? now));
    previous = now;
    const t = elapsed / 1850;
    if (t >= 1 || !motion.matches) {
      plane.removeAttribute('transform');
      flight.setAttribute('stroke-dasharray', pattern);
      return;
    }

    // Ease into the landing and keep the plane small through the loop.
    const progress = t + t * t * (1 - t);
    const distance = progress * length;
    const point = route.getPointAtLength(distance);
    const angle = heading(distance) - finalHeading;
    const grow = Math.max(0, (t - .6) / .4);
    const scale = .27 + .73 * grow * grow * (3 - 2 * grow);
    plane.setAttribute('transform',
      `translate(${point.x} ${point.y}) rotate(${angle}) scale(${scale}) translate(${-tail.x} ${-tail.y})`);

    // Reveal only the travelled segment, even where the loop crosses itself.
    const drawn = progress * 100;
    const pairs = Math.floor(drawn / (dash + gap));
    const lastDash = Math.min(dash, drawn % (dash + gap));
    flight.setAttribute('stroke-dasharray', (pattern + ' ').repeat(pairs) + lastDash + ' 100');
    requestAnimationFrame(drawFlight);
  }
  requestAnimationFrame(drawFlight);
}

// Prepare offscreen items only. Replaying requires scrolling fully past them.
if ('IntersectionObserver' in window && motion.matches) {
  const entrances = new IntersectionObserver(entries => {
    for (const { target, boundingClientRect, isIntersecting, intersectionRatio } of entries) {
      const classes = target.classList;
      if (!isIntersecting && boundingClientRect.top >= window.innerHeight) {
        classes.remove('in-view');
        classes.add('reveal-pending');
      } else if (intersectionRatio >= .16 || boundingClientRect.top < 0) {
        // A fast scroll or a keyboard jump can skip the trigger altogether.
        if (classes.contains('reveal-pending')) {
          classes.remove('reveal-pending');
          if (isIntersecting && !target.matches(':focus-within')) classes.add('in-view');
        }
      }
    }
  }, { threshold: [0, .16] });
  const targets = document.querySelectorAll(`
    section .eyebrow, .feature-copy > :not(.eyebrow), .preview, #work-title, .projects-grid article,
    .split > :first-child > :not(.eyebrow), .about-copy p, .history summary, .history li,
    #contact-form label, #contact-form button, footer small, footer .text-link,
    .example > *, .story-body > *
  `);
  for (const target of targets) entrances.observe(target);
}

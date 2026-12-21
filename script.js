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
if (links.length) {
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

const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');

toggle.addEventListener('click', () => {
  const isOpen = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!isOpen));
  toggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
  nav.classList.toggle('open', !isOpen);
});

nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
  }
});

const sections = [...document.querySelectorAll('main section[id]')];
const links = [...document.querySelectorAll('.nav-link')];
const observer = new IntersectionObserver((entries) => {
  const visible = entries.filter(entry => entry.isIntersecting)
    .sort((first, second) => second.intersectionRatio - first.intersectionRatio)[0];
  if (!visible) return;
  for (const link of links) {
    const active = link.hash === `#${visible.target.id}`;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}, { rootMargin: '-20% 0px -45% 0px', threshold: [0, 0.1, 0.25, 0.5] });

sections.forEach(section => observer.observe(section));

const aboutSection = document.querySelector('.about-section');
if (aboutSection && 'IntersectionObserver' in window) {
  const artworkObserver = new IntersectionObserver(([entry]) => {
    aboutSection.classList.toggle('is-offscreen', !entry.isIntersecting);
  }, { rootMargin: '100px' });
  artworkObserver.observe(aboutSection);
}

import { createElement as element } from './utils.js';

function initializeChapterNavigation() {
  const shell = document.querySelector('.page-shell');
  const hero = shell?.querySelector('.platform-hero');
  const actions = hero?.querySelector('.hero-actions');
  const animations = document.getElementById('animations-js');
  const videos = document.getElementById('videos-manim');
  if (!actions || !animations || !videos || animations.hidden || videos.hidden) return;

  const tabs = element('div', { className: 'hero-actions' });
  const sections = [[animations, 'Animations'], [videos, 'Vid\u00e9os']];
  const tabLinks = sections.map(([target]) => actions.querySelector(`a[href="#${target.id}"]`));
  if (tabLinks.some((link) => !link)) return;
  tabLinks.forEach((link, index) => {
    const [, label] = sections[index];
    link.textContent = label;
    tabs.append(link);
  });

  const reservedIds = new Set([...document.querySelectorAll('[id]')].map(({ id }) => id));
  const entries = [];
  for (const [index, title] of [...animations.querySelectorAll('h3')].entries()) {
    const target = title.closest('article') ?? title;
    if (!target.id) {
      let id = `notion-${index + 1}`;
      while (reservedIds.has(id)) id += '-animation';
      reservedIds.add(id);
      target.id = id;
    }
    target.classList.add('chapter-activity');
    entries.push([target, title.textContent.trim()]);
  }
  for (const link of actions.querySelectorAll('a[href^="#"]:not([hidden])')) {
    const target = document.getElementById(link.hash.slice(1));
    if (!target || target.hidden) continue;
    entries.push([target, link.textContent]);
    link.remove();
  }

  const summary = element('summary', { text: 'Sommaire' });
  const items = entries.map(([target, text]) =>
    element('li', {}, [element('a', { text, attrs: { href: `#${target.id}` } })]));
  const menu = element('details', {}, [summary, element('ul', {}, items)]);
  const nav = element('nav', { className: 'chapter-nav', attrs: { 'aria-label': 'Navigation du chapitre' } },
    [tabs, entries.length ? menu : null]);
  hero.after(nav);
  if (!actions.querySelector('a:not([hidden])')) actions.hidden = true;

  function updateActiveTab() {
    const index = Number(videos.getBoundingClientRect().top <= nav.offsetHeight + 24);
    tabLinks.forEach((link, i) => {
      if (i === index) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  const syncHeight = () => {
    shell.style.setProperty('--chapter-nav-height', `${nav.offsetHeight}px`);
    updateActiveTab();
  };
  syncHeight();
  new ResizeObserver(syncHeight).observe(nav);
  let pending = false;
  window.addEventListener('scroll', () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; updateActiveTab(); });
  }, { passive: true });

  function closeMenu() { menu.open = false; }
  nav.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    closeMenu();
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
  document.addEventListener('click', (event) => { if (!menu.contains(event.target)) closeMenu(); });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.open) {
      closeMenu();
      summary.focus();
    }
  });

  const initialTarget = document.getElementById(location.hash.slice(1));
  if (initialTarget && !initialTarget.hidden && !initialTarget.closest('[hidden]')) initialTarget.scrollIntoView();
}

document.addEventListener('DOMContentLoaded', initializeChapterNavigation, { once: true });

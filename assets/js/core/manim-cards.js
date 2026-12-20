import { createElement } from './utils.js';

export function renderManimCards(container, videos) {
  if (!container) return;

  const observer = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          target.preload = 'metadata';
          observer.unobserve(target);
        }
      }, { rootMargin: '240px 0px' })
    : null;

  const cards = [...videos].sort((a, b) => a.order - b.order).map((video) => {
    const title = createElement('h3', { text: video.title });
    const description = createElement('p', { text: video.description });
    const links = createElement('div', { className: 'card-links' });
    const content = createElement('div', { className: 'manim-card-content' }, [title, description, links]);
    const card = createElement('article', { className: 'manim-card' });

    if (video.videoPath) {
      const player = createElement('video', {
        className: 'manim-player',
        attrs: {
          'aria-label': video.title,
          src: video.videoPath,
          controls: '',
          playsinline: '',
          preload: observer ? 'none' : 'metadata',
        },
      });
      card.append(createElement('div', { className: 'manim-preview' }, [player]));
      observer?.observe(player);
      links.append(createElement('a', {
        className: 'btn btn-secondary',
        text: 'Ouvrir le MP4',
        attrs: { href: video.videoPath, 'aria-label': `Ouvrir le MP4 : ${video.title}` },
      }));
    }

    if (video.sourcePath) {
      links.append(createElement('a', {
        className: 'btn btn-secondary',
        text: 'Code source',
        attrs: { href: video.sourcePath, 'aria-label': `Code source : ${video.title}` },
      }));
    }

    card.append(content);
    return card;
  });

  container.replaceChildren(...cards);
}

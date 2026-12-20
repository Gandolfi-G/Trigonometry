import { chapters } from './content/chapters.js';
import { createElement as element } from './core/utils.js';
import { VERSION_LABEL, RELEASE_DATE } from './core/version.js';

document.getElementById('site-version').textContent = VERSION_LABEL;
document.getElementById('release-date').textContent = RELEASE_DATE;

const directory = document.getElementById('chapter-list');
const search = document.getElementById('chapter-search');
const status = document.getElementById('chapter-search-status');
const worked = new Set(['calcul-litteral', 'equations-inequations', 'operations-fonctions-bijectives', 'trigonometrie']);
const normalize = (text) => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

const rows = [...chapters].sort((a, b) => a.order - b.order).map((chapter) => {
  const pending = chapter.status === '\u00c0 pr\u00e9parer';
  const isWorked = worked.has(chapter.id);
  const number = element('span', {
    className: 'directory-number', text: String(chapter.order).padStart(2, '0'),
    attrs: { 'aria-label': `Chapitre ${chapter.order}` },
  });
  const heading = element('div', { className: 'directory-row-heading' }, [
    element('h2', { text: chapter.title }),
    pending || isWorked ? element('span', {
      className: `directory-state${isWorked ? ' is-worked' : ''}`,
      text: pending ? chapter.status : 'D\u00e9j\u00e0 travaill\u00e9',
    }) : null,
  ]);
  const resources = [
    chapter.jsCount && `${chapter.jsCount} animations`,
    chapter.manimCount && `${chapter.manimCount} vid\u00e9os`,
  ].filter(Boolean).join(' \u00b7 ');
  const row = element('a', { className: 'directory-row', attrs: { href: chapter.path } }, [
    number,
    element('div', { className: 'directory-copy' }, [heading, element('p', { text: chapter.description })]),
    element('span', { className: 'directory-resources', text: resources }),
    element('span', { className: 'directory-arrow', text: '\u2192', attrs: { 'aria-hidden': 'true' } }),
  ]);
  return { row, key: normalize(`${chapter.order} ${chapter.title} ${chapter.description}`) };
});

directory.append(...rows.map(({ row }) => row));
search.labels[0].hidden = false;
search.addEventListener('input', () => {
  const words = normalize(search.value).trim().split(/\s+/).filter(Boolean);
  const count = rows.reduce((total, { row, key }) => {
    row.hidden = !words.every((word) => key.includes(word));
    return total + Number(!row.hidden);
  }, 0);
  status.hidden = !words.length;
  status.textContent = count ? `${count} chapitre${count > 1 ? 's' : ''}` : 'Aucun chapitre correspondant.';
});

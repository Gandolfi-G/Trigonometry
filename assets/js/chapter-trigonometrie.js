import { renderManimCards } from './core/manim-cards.js';
import { notions } from './content/notions.js';
import { manimVideos } from './content/manim-videos.js';
import { VERSION_LABEL, RELEASE_DATE } from './core/version.js';

const versionNode = document.getElementById('site-version');
const releaseNode = document.getElementById('release-date');
const notionListNode = document.getElementById('notion-list');
const manimListNode = document.getElementById('manim-list');

if (versionNode) {
  versionNode.textContent = VERSION_LABEL;
}

if (releaseNode) {
  releaseNode.textContent = RELEASE_DATE;
}

if (notionListNode) {
  const sortedNotions = [...notions].sort((a, b) => a.order - b.order);

  sortedNotions.forEach((notion) => {
    const card = document.createElement('article');
    card.className = 'notion-card notion-card-rich';

    if (Array.isArray(notion.cardColors) && notion.cardColors.length === 2) {
      card.style.setProperty('--card-c1', notion.cardColors[0]);
    }

    const media = document.createElement('div');
    media.className = 'notion-media';

    const indexTag = document.createElement('span');
    indexTag.className = 'notion-index';
    indexTag.textContent = String(notion.order).padStart(2, '0');

    const formulaTag = document.createElement('span');
    formulaTag.className = 'notion-formula';
    formulaTag.textContent = notion.cardFormula;

    media.append(indexTag, formulaTag);

    const content = document.createElement('div');
    content.className = 'notion-card-content';

    const title = document.createElement('h3');
    title.className = 'notion-card-title';
    title.textContent = notion.title;

    const subtitle = document.createElement('p');
    subtitle.className = 'notion-card-subtitle';
    subtitle.textContent = notion.subtitle;

    const description = document.createElement('p');
    description.className = 'notion-card-description';
    description.textContent = notion.description;

    const links = document.createElement('div');
    links.className = 'card-links';

    const openLink = document.createElement('a');
    openLink.href = notion.pagePath;
    openLink.className = 'btn btn-primary';
    openLink.textContent = 'Voir la notion';
    openLink.setAttribute('aria-label', `Voir la notion : ${notion.title}`);

    const customizeLink = document.createElement('a');
    customizeLink.href = notion.customizerPath;
    customizeLink.className = 'btn btn-secondary';
    customizeLink.textContent = 'Personnaliser';

    links.append(openLink, customizeLink);
    content.append(title, subtitle, description, links);
    card.append(media, content);
    notionListNode.append(card);
  });
}

renderManimCards(manimListNode, manimVideos);

import { renderManimCards } from './core/manim-cards.js';
import { calculLitteralVideos } from './content/calcul-litteral-videos.js';
import { VERSION_LABEL, RELEASE_DATE } from './core/version.js';
import { algebraFromSearch, algebraTypes, compileAlgebra } from './content/calcul-litteral-exemples.js';
import { exampleLink } from './core/example-editor.js';
import { createElement } from './core/utils.js';

const versionNode = document.getElementById('site-version');
const releaseNode = document.getElementById('release-date');
const manimListNode = document.getElementById('manim-list');

if (versionNode) versionNode.textContent = VERSION_LABEL;
if (releaseNode) releaseNode.textContent = RELEASE_DATE;

function rangeValue(id) {
  return Number(document.getElementById(id)?.value || 0);
}

function setText(id, text) {
  const node = document.getElementById(id);
  if (node) node.textContent = text;
}

function renderDistribution() {
  const a = rangeValue('dist-a');
  const b = rangeValue('dist-b');
  const k = rangeValue('dist-k');
  const board = document.getElementById('dist-board');

  setText('dist-a-value', `${a}x`);
  setText('dist-b-value', `${b}`);
  setText('dist-k-value', `${k}`);
  setText('dist-formula', 'k(ax + b) = k · ax + k · b');
  setText('dist-expression', `${k}(${a}x + ${b}) = ${k} · ${a}x + ${k} · ${b} = ${k * a}x + ${k * b}`);

  board.innerHTML = '';
  board.className = 'distribution-board';
  board.style.setProperty('--left-width', `${a}fr`);
  board.style.setProperty('--right-width', `${b}fr`);
  board.append(
    dimensionLabel('', 'corner-label'),
    dimensionLabel(`a·x = ${a}x`, 'top-label param-blue'),
    dimensionLabel(`b = ${b}`, 'top-label top-label-right param-red'),
    dimensionLabel(`k = ${k}`, 'side-label param-green'),
    block(`${k} · ${a}x`, 'term-blue', `${k * a}x`),
    block(`${k} · ${b}`, 'term-red', `${k * b}`),
  );
}

function renderSquareIdentity() {
  const a = rangeValue('square-a');
  const b = rangeValue('square-b');
  const board = document.getElementById('square-board');

  setText('square-a-value', `${a}`);
  setText('square-b-value', `${b}`);
  setText('square-formula', '(a + b)² = a² + ab + ba + b² = a² + 2ab + b²');
  setText('square-expression', `(${a} + ${b})² = ${a ** 2} + ${a} · ${b} + ${b} · ${a} + ${b ** 2} = ${(a + b) ** 2}`);

  board.innerHTML = '';
  board.className = 'square-board dimensioned-square-board';
  board.style.setProperty('--a-size', `${a}fr`);
  board.style.setProperty('--b-size', `${b}fr`);
  board.append(
    dimensionLabel('', 'corner-label'),
    dimensionLabel(`a = ${a}`, 'top-label param-blue'),
    dimensionLabel(`b = ${b}`, 'top-label top-label-right param-orange'),
    dimensionLabel(`a = ${a}`, 'side-label param-blue'),
    dimensionLabel(`b = ${b}`, 'side-label side-label-bottom param-orange'),
    block('a²', 'term-blue square-piece-a2'),
    block('ab', 'term-mixed square-piece-ab-top'),
    block('ba', 'term-mixed square-piece-ab-bottom'),
    block('b²', 'term-orange square-piece-b2'),
  );
}

function renderFactorisation() {
  const board = document.querySelector('.factor-flow');
  if (!board) return;
  board.className = 'factor-flow factor-color-flow';
  board.innerHTML = `
    <div class="factor-row">
      <span class="term-source term-source-blue">6x</span>
      <span>+</span>
      <span class="term-source term-source-orange">9</span>
    </div>
    <span class="flow-arrow">→</span>
    <div class="factor-row">
      <span class="factor-token">3</span>
      <span>·</span>
      <span class="inside-token term-source-blue">2x</span>
      <span>+</span>
      <span class="factor-token">3</span>
      <span>·</span>
      <span class="inside-token term-source-orange">3</span>
    </div>
    <span class="flow-arrow">→</span>
    <div class="factor-result">
      <span class="factor-token">3</span><strong>(<span class="inside-token term-source-blue">2x</span> + <span class="inside-token term-source-orange">3</span>)</strong>
    </div>
    <div class="factor-legend">
      <span><i class="legend-dot factor-dot"></i>facteur commun</span>
      <span><i class="legend-dot blue-dot"></i>reste de 6x</span>
      <span><i class="legend-dot orange-dot"></i>reste de 9</span>
    </div>
  `;
}

const divisionSteps = [
  {
    active: 'start',
    quotient: '',
    rows: [],
    caption: 'On pose la division euclidienne : x² + 5x + 6 est divisé par x + 2.',
  },
  {
    active: 'xterm',
    quotient: 'x',
    rows: [],
    caption: 'On regarde le premier terme : pour obtenir x² avec x, il faut multiplier par x.',
  },
  {
    active: 'first-product',
    quotient: 'x',
    rows: [{ type: 'subtract', text: '- (x² + 2x)' }],
    caption: 'On calcule x · (x + 2) = x² + 2x, puis on va le soustraire.',
  },
  {
    active: 'first-remainder',
    quotient: 'x',
    rows: [
      { type: 'subtract', text: '- (x² + 2x)' },
      { type: 'result', text: '3x + 6' },
    ],
    caption: 'La soustraction donne : x² + 5x + 6 - (x² + 2x) = 3x + 6.',
  },
  {
    active: 'constant',
    quotient: 'x + 3',
    rows: [
      { type: 'subtract', text: '- (x² + 2x)' },
      { type: 'result', text: '3x + 6' },
    ],
    caption: 'On recommence avec 3x : pour obtenir 3x avec x, il faut multiplier par 3.',
  },
  {
    active: 'second-product',
    quotient: 'x + 3',
    rows: [
      { type: 'subtract', text: '- (x² + 2x)' },
      { type: 'result', text: '3x + 6' },
      { type: 'subtract', text: '- (3x + 6)' },
    ],
    caption: 'On calcule 3 · (x + 2) = 3x + 6, puis on soustrait une deuxième fois.',
  },
  {
    active: 'done',
    quotient: 'x + 3',
    rows: [
      { type: 'subtract', text: '- (x² + 2x)' },
      { type: 'result', text: '3x + 6' },
      { type: 'subtract', text: '- (3x + 6)' },
      { type: 'remainder', text: '0' },
    ],
    caption: 'Le reste vaut 0, donc x² + 5x + 6 = (x + 2) · (x + 3).',
  },
];

let divisionStepIndex = 0;

function renderPolynomialDivision() {
  const board = document.querySelector('.division-board');
  if (!board) return;

  const legacyCaption = board.nextElementSibling;
  if (legacyCaption?.classList.contains('chapter-meta')) {
    legacyCaption.hidden = true;
  }

  const step = divisionSteps[divisionStepIndex];
  board.className = 'division-board polynomial-division';
  board.innerHTML = `
    <div class="division-stage">
      <div class="division-left">
        <div class="division-dividend ${step.active === 'start' ? 'is-active' : ''}">x² + 5x + 6</div>
        <div class="division-work">
          ${step.rows.map((row) => `<div class="division-row ${row.type}">${row.text}</div>`).join('')}
        </div>
      </div>
      <div class="division-right">
        <div class="division-divisor">x + 2</div>
        <div class="division-quotient ${step.quotient ? 'is-filled' : ''}">${step.quotient || '?'}</div>
      </div>
    </div>
    <div class="division-focus ${step.active}">
      <span class="focus-pill focus-blue">x² ÷ x = x</span>
      <span class="focus-pill focus-purple">x · (x + 2)</span>
      <span class="focus-pill focus-orange">3x ÷ x = 3</span>
    </div>
    <p class="division-caption">${step.caption}</p>
    <div class="division-controls">
      <button class="btn btn-secondary" type="button" data-division-action="prev">Précédent</button>
      <button class="btn btn-primary" type="button" data-division-action="next">${divisionStepIndex === divisionSteps.length - 1 ? 'Rejouer' : 'Étape suivante'}</button>
    </div>
  `;

  board.querySelector('[data-division-action="prev"]')?.toggleAttribute('disabled', divisionStepIndex === 0);
  board.querySelector('[data-division-action="prev"]')?.addEventListener('click', () => {
    divisionStepIndex = Math.max(0, divisionStepIndex - 1);
    renderPolynomialDivision();
    board.querySelector('[data-division-action="prev"]:enabled, [data-division-action="next"]').focus({ preventScroll: true });
  });
  board.querySelector('[data-division-action="next"]')?.addEventListener('click', () => {
    divisionStepIndex = divisionStepIndex === divisionSteps.length - 1 ? 0 : divisionStepIndex + 1;
    renderPolynomialDivision();
    board.querySelector('[data-division-action="next"]').focus({ preventScroll: true });
  });
}

function block(text, className, result = '') {
  const node = document.createElement('div');
  node.className = `area-piece ${className}`;
  if (result) {
    const product = document.createElement('span');
    product.className = 'area-product';
    product.textContent = text;
    const value = document.createElement('strong');
    value.textContent = result;
    node.append(product, value);
  } else {
    node.textContent = text;
  }
  return node;
}

function dimensionLabel(text, className) {
  const node = document.createElement('div');
  node.className = `area-dimension ${className}`;
  node.textContent = text;
  return node;
}

function drawCustomDiagram(diagram, board, current, showSteps) {
  if (diagram.type === 'division') {
    board.className = 'division-stage';
    const work = createElement('div', { className: 'division-work' });
    for (const { product, remainder } of (showSteps ? current?.rows : null) ?? []) {
      work.append(
        createElement('div', { className: 'division-row subtract', text: `− (${product})` }),
        createElement('div', { className: 'division-row result', text: remainder }),
      );
    }
    board.replaceChildren(
      createElement('div', { className: 'division-left' }, [
        createElement('div', { text: diagram.dividend }),
        work,
      ]),
      createElement('div', { className: 'division-right' }, [
        createElement('div', { className: 'division-divisor', text: diagram.divisor }),
        createElement('div', { className: 'division-quotient', text: current?.quotient ?? '?' }),
      ]),
    );
    return;
  }
  const [a, b] = diagram.labels;
  const left = Math.max(0.35, diagram.a / Math.max(diagram.a, diagram.b));
  const right = Math.max(0.35, diagram.b / Math.max(diagram.a, diagram.b));
  if (diagram.type === 'square') {
    board.className = 'square-board dimensioned-square-board';
    board.style.setProperty('--a-size', `${left}fr`);
    board.style.setProperty('--b-size', `${right}fr`);
    board.replaceChildren(
      dimensionLabel('', 'corner-label'),
      dimensionLabel(`A = ${a}`, 'top-label param-blue'),
      dimensionLabel(`B = ${b}`, 'top-label top-label-right param-orange'),
      dimensionLabel(`A = ${a}`, 'side-label param-blue'),
      dimensionLabel(`B = ${b}`, 'side-label side-label-bottom param-orange'),
      block(current ? 'A²' : '?', 'term-blue square-piece-a2'),
      block(current ? 'AB' : '?', 'term-mixed square-piece-ab-top'),
      block(current ? 'AB' : '?', 'term-mixed square-piece-ab-bottom'),
      block(current ? 'B²' : '?', 'term-orange square-piece-b2'),
    );
    return;
  }
  board.className = 'distribution-board';
  board.style.setProperty('--left-width', `${left}fr`);
  board.style.setProperty('--right-width', `${right}fr`);
  board.replaceChildren(
    dimensionLabel('', 'corner-label'),
    dimensionLabel(a, 'top-label param-blue'),
    dimensionLabel(b, 'top-label top-label-right param-red'),
    dimensionLabel(diagram.height, 'side-label param-green'),
    block(current ? diagram.pieces[0] : '?', 'term-blue'),
    block(current ? diagram.pieces[1] : '?', 'term-red'),
  );
}

function showCustomAlgebra() {
  const params = new URLSearchParams(location.search);
  if (!params.has('exemple')) return false;
  const settings = algebraFromSearch();
  const embedded = params.get('apercu') === '1';
  const section = document.getElementById('exemple-personnalise');
  const content = document.getElementById('algebra-example-content');
  section.hidden = false;
  content.className = 'algebra-example-content';

  if (embedded) document.body.classList.add('algebra-embedded');
  if (embedded || settings?.solo) {
    document.body.classList.add('algebra-personalized');
    for (const id of ['animations-js', 'videos-manim']) document.getElementById(id).hidden = true;
    document.querySelectorAll('.hero-actions a[href^="#"]').forEach((link) => { link.hidden = true; });
  }
  if (settings) document.getElementById('algebra-customize').href = exampleLink(settings, './personnaliser.html').split('#')[0];

  let exercise;
  try {
    if (!settings) throw new Error('Cet exemple est illisible. Ouvre l’éditeur pour le recréer.');
    exercise = compileAlgebra(settings);
  } catch (error) {
    content.textContent = error.message;
    return Boolean(embedded || settings?.solo);
  }

  setText('algebra-example-title', settings.title.trim() || algebraTypes[settings.type]);
  const options = new Set(settings.show);
  const board = createElement('div');
  const details = createElement('div', { className: 'algebra-example-details' });
  const actions = createElement('div', { className: 'algebra-example-actions' });
  const progress = createElement('p', { className: 'chapter-meta', attrs: { role: 'status' } });
  const equation = createElement('p', { className: 'expression-display' });
  const explanation = createElement('p');
  const previous = createElement('button', { className: 'btn btn-secondary', text: 'Précédent', attrs: { type: 'button' } });
  const next = createElement('button', { className: 'btn btn-primary', attrs: { type: 'button' } });
  const reveal = createElement('button', {
    className: 'btn btn-primary',
    text: 'Afficher la correction',
    attrs: { type: 'button', 'aria-expanded': 'false', 'aria-controls': 'algebra-correction' },
  });
  details.id = 'algebra-correction';
  actions.append(previous, next);
  if (options.has('steps')) details.append(progress);
  details.append(equation);
  if (options.has('explanations')) details.append(explanation);
  if (options.has('steps')) details.append(actions);
  content.append(createElement('p', { className: 'expression-display', text: exercise.initial }));

  const showBoard = options.has('diagram') && exercise.diagram;
  const showSteps = options.has('steps');
  const last = exercise.steps.length - 1;
  let visible = settings.answerMode === 'always';
  let index = 0;
  if (showBoard) content.append(board);
  if (settings.answerMode === 'reveal') content.append(reveal);
  content.append(details);

  function draw() {
    const current = visible ? exercise.steps[showSteps ? index : last] : null;
    if (showBoard) drawCustomDiagram(exercise.diagram, board, current, showSteps);
    details.hidden = !visible;
    if (!current) return;
    progress.textContent = `Étape ${index + 1} sur ${last + 1}`;
    equation.textContent = current.line;
    explanation.textContent = current.explanation;
    previous.setAttribute('aria-disabled', String(index === 0));
    next.textContent = index === last ? 'Recommencer' : 'Étape suivante';
  }
  reveal.addEventListener('click', () => {
    visible = !visible;
    reveal.setAttribute('aria-expanded', String(visible));
    reveal.textContent = visible ? 'Masquer la correction' : 'Afficher la correction';
    draw();
  });
  previous.addEventListener('click', () => {
    if (index === 0) return;
    index--;
    draw();
  });
  next.addEventListener('click', () => {
    index = index === last ? 0 : index + 1;
    draw();
  });
  draw();
  return Boolean(embedded || settings.solo);
}

['dist-a', 'dist-b', 'dist-k'].forEach((id) => {
  document.getElementById(id)?.addEventListener('input', renderDistribution);
});

['square-a', 'square-b'].forEach((id) => {
  document.getElementById(id)?.addEventListener('input', renderSquareIdentity);
});

if (!showCustomAlgebra()) {
  renderDistribution();
  renderSquareIdentity();
  renderFactorisation();
  renderPolynomialDivision();
  renderManimCards(manimListNode, calculLitteralVideos);
}

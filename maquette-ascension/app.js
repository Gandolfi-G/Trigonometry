import { chapters } from '../assets/js/content/chapters.js';
import { parsePolynomial, readPolynomial, display } from '../assets/js/core/polynomial.js';
import { parseMathExpression } from '../assets/js/core/math-expression.js';
import { loadFromStorage, saveToStorage } from '../assets/js/core/storage.js';

const exercises = [
  { name: 'Distributivité', level: 'Le camp de base', title: 'Développer une expression', instruction: 'Développe puis réduis cette expression.', formula: '3(3x + 4)', expected: '9x + 12', hint: 'Multiplie chacun des deux termes de la parenthèse par 3.', explanation: '3 · 3x + 3 · 4 = 9x + 12.', x: 68, y: 66 },
  { name: 'Identités remarquables', short: 'Identités', level: 'Le premier col', title: 'Développer un carré', instruction: 'Développe et réduis le carré de cette somme.', formula: '(x + 4)²', expected: 'x² + 8x + 16', hint: 'Utilise (a + b)² = a² + 2ab + b² avec a = x et b = 4.', explanation: 'x² + 2 · x · 4 + 16 = x² + 8x + 16.', x: 54, y: 53 },
  { name: 'Factorisation', level: 'Le refuge', title: 'Mettre un facteur en évidence', instruction: 'Factorise complètement cette expression.', formula: '6x + 9', expected: '3(2x + 3)', hint: '6 et 9 sont tous deux multiples de 3.', explanation: '6x + 9 = 3 · 2x + 3 · 3 = 3(2x + 3).', factored: true, x: 80, y: 42 },
  { name: 'Différence de carrés', short: 'Le sommet', level: 'Le sommet', title: 'Reconnaître une différence de carrés', instruction: 'Factorise cette expression en un produit de deux facteurs du premier degré.', formula: 'x² − 25', expected: '(x − 5)(x + 5)', hint: 'Remarque que 25 = 5². Utilise a² − b² = (a − b)(a + b).', explanation: 'x² − 5² = (x − 5)(x + 5).', factored: true, x: 79, y: 12 },
];

const $ = (id) => document.getElementById(id);
const make = (tag, cls, content) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (content) el.textContent = content;
  return el;
};
const storageKey = 'maquette-ascension-v1';
const saved = loadFromStorage(storageKey, []);
const completed = new Set(Array.isArray(saved) ? saved.filter((n) => Number.isInteger(n) && n >= 0 && n < exercises.length) : []);
let current = Math.max(0, exercises.findIndex((_, i) => !completed.has(i)));
const trail = $('trail');
const steps = $('steps');

const markers = exercises.map((exercise, i) => {
  const button = make('button', 'trail-node');
  button.type = 'button';
  button.style.setProperty('--x', `${exercise.x}%`);
  button.style.setProperty('--y', `${exercise.y}%`);
  const badge = make('span', 'badge');
  button.append(badge, make('span', '', exercise.short || exercise.name));
  button.addEventListener('click', () => select(i, true));
  trail.append(button);
  return { button, badge };
});

const buttons = exercises.map((exercise, i) => {
  const li = make('li');
  const button = make('button', 'step-button');
  button.type = 'button';
  const number = make('span', 'step-number');
  const copy = make('span');
  const state = make('small', '', exercise.level);
  copy.append(make('strong', '', exercise.name), state);
  button.append(number, copy);
  button.addEventListener('click', () => select(i, true));
  li.append(button);
  steps.append(li);
  return { button, number, state };
});

function renderProgress() {
  $('progress').value = completed.size;
  $('progress-label').textContent = completed.size === exercises.length ? 'Sommet atteint ! 4 / 4' : `${completed.size} / ${exercises.length} étapes`;
  $('hero-start').textContent = completed.size === exercises.length ? 'Revoir le parcours →' : completed.size ? 'Reprendre l’ascension →' : 'Commencer l’ascension →';
  exercises.forEach((exercise, i) => {
    const done = completed.has(i);
    const active = i === current;
    const { button, badge } = markers[i];
    const step = buttons[i];
    badge.textContent = step.number.textContent = done ? '✓' : String(i + 1);
    step.state.textContent = done ? 'Étape validée' : exercise.level;
    [button, step.button].forEach((el) => {
      el.classList.toggle('is-current', active);
      el.classList.toggle('is-complete', done);
      if (active) el.setAttribute('aria-current', 'step');
      else el.removeAttribute('aria-current');
      el.setAttribute('aria-label', `Étape ${i + 1} : ${exercise.name}${done ? ', validée' : ''}`);
    });
  });
}

function select(i, focusExercise = false) {
  current = i;
  const exercise = exercises[i];
  $('exercise-index').textContent = `ÉTAPE ${String(i + 1).padStart(2, '0')}`;
  $('exercise-level').textContent = exercise.level;
  $('exercise-title').textContent = exercise.title;
  $('exercise-instruction').textContent = exercise.instruction;
  $('formula').textContent = exercise.formula;
  $('answer').value = '';
  $('answer').placeholder = exercise.factored ? 'Ex. : 3(x + 2)' : 'Ex. : 3x + 2';
  $('hint-text').textContent = exercise.hint;
  $('hint-text').hidden = true;
  $('hint').textContent = 'Afficher un indice';
  $('hint').setAttribute('aria-expanded', 'false');
  $('feedback').hidden = true;
  $('next').hidden = !completed.has(i) || i === exercises.length - 1;
  renderProgress();
  if (focusExercise) {
    $('exercise-title').tabIndex = -1;
    $('exercise-title').focus({ preventScroll: true });
    $('exercice').scrollIntoView({ block: 'start' });
  }
}

function isExpanded(node) {
  if (node.type === 'BinaryExpression') {
    if (node.operator === '**') return node.left.type === 'Identifier' && node.left.name === 'x' && node.right.type === 'Literal';
    if (node.operator === '*' || node.operator === '/') return node.left.type !== 'BinaryExpression' && node.right.type !== 'BinaryExpression';
    return ['+', '-'].includes(node.operator) && isExpanded(node.left) && isExpanded(node.right);
  }
  return node.type === 'Identifier' || node.type === 'Literal' || (node.type === 'UnaryExpression' && isExpanded(node.argument));
}

function isReduced(node) {
  if (!isExpanded(node)) return false;
  const degrees = new Set();
  function collect(term) {
    if (term.type === 'BinaryExpression' && ['+', '-'].includes(term.operator)) {
      return collect(term.left) && collect(term.right);
    }
    const degree = readPolynomial(term).length - 1;
    if (degrees.has(degree)) return false;
    degrees.add(degree);
    return true;
  }
  return collect(node);
}

function isFactored(node, index) {
  if (node.type !== 'BinaryExpression' || node.operator !== '*') return false;
  const factors = [readPolynomial(node.left), readPolynomial(node.right)];
  if (index === 3) return factors.every(poly => poly.length === 2);
  return factors.some(poly => poly.length === 1 && poly[0].d === 1n && (poly[0].n === 3n || poly[0].n === -3n))
    && factors.some(poly => poly.length === 2);
}

$('answer-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const exercise = exercises[current];
  const feedback = $('feedback');
  let correct = false;
  let message;
  try {
    const raw = $('answer').value;
    const equivalent = display(parsePolynomial(raw, 'Réponse')) === display(parsePolynomial(exercise.expected, 'Résultat'));
    const tree = parseMathExpression(raw);
    const appropriateForm = exercise.factored ? isFactored(tree, current) : isReduced(tree);
    correct = equivalent && appropriateForm;
    message = correct ? `Bravo ! ${exercise.explanation}` : equivalent ? 'Ton expression est équivalente. Il reste à effectuer la transformation demandée.' : 'Pas tout à fait. Réessaie ou ouvre l’indice.';
  } catch (error) {
    message = error.message;
  }
  if (correct) {
    completed.add(current);
    saveToStorage(storageKey, [...completed]);
    renderProgress();
    $('next').hidden = current === exercises.length - 1;
    if (completed.size === exercises.length) message += ' Tu as atteint le sommet !';
  }
  feedback.textContent = message;
  feedback.classList.toggle('correct', correct);
  feedback.hidden = false;
});

$('next').addEventListener('click', () => select(Math.min(current + 1, exercises.length - 1), true));
$('hint').addEventListener('click', () => {
  const opening = $('hint-text').hidden;
  $('hint-text').hidden = !opening;
  $('hint').textContent = opening ? 'Masquer l’indice' : 'Afficher un indice';
  $('hint').setAttribute('aria-expanded', String(opening));
});
$('reset').addEventListener('click', () => {
  if (!confirm('Recommencer les quatre étapes depuis le début ?')) return;
  completed.clear();
  saveToStorage(storageKey, []);
  select(0);
  $('parcours').scrollIntoView({ block: 'start' });
});
$('hero-start').addEventListener('click', () => select(Math.max(0, exercises.findIndex((_, i) => !completed.has(i)))));

for (const chapter of chapters) {
  const link = make('a', 'chapter');
  link.href = chapter.path;
  link.append(make('span', '', String(chapter.order).padStart(2, '0')), make('strong', '', chapter.title), make('span', '', '→'));
  $('chapter-list').append(link);
}
select(current);

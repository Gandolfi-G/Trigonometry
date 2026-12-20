import { renderManimCards } from './core/manim-cards.js';
import { limitesContinuiteVideos } from './content/limites-continuite-videos.js';
import { VERSION_LABEL, RELEASE_DATE } from './core/version.js';
import { localExamples, factorExamples, limitQuestions } from './content/limites-continuite-exemples.js';
import { createElement } from './core/utils.js';
import { compileExample, exampleFromSearch, exampleLink } from './content/limites-personnalisation.js';
import { colors, number, makePlot } from './core/math-plot.js';

const byId = (id) => document.getElementById(id);
const approachGaps = [0.8, 0.5, 0.2, 0.1, 0.05, 0.01];

byId('site-version').textContent = VERSION_LABEL;
byId('release-date').textContent = RELEASE_DATE;


function showSamples(output, entries) {
  output.replaceChildren(...entries.map(([side, x, y, position]) =>
    createElement('div', { className: `limit-${side}` }, [
      `${side === 'left' ? 'Gauche' : 'Droite'} : x = ${number(x)} → f(x) ${Number.isFinite(y) ? '= ' + number(y) : 'indéfinie'}`,
      position ? createElement('span', { className: 'limit-off-chart', text: ` · ${position}` }) : null,
    ])
  ));
}

function observationControl(container, values, describe, render, labels) {
  let index = 0;
  const group = createElement('div', {
    className: 'limit-observation-actions',
    attrs: { role: 'group', 'aria-label': labels.group },
  });
  const output = createElement('output');
  const buttons = [labels.back, labels.forward].map((text, buttonIndex) => {
    const button = createElement('button', {
      className: `btn ${buttonIndex === 0 ? 'btn-secondary' : 'btn-primary'}`,
      text,
      attrs: { type: 'button' },
    });
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') === 'true') return;
      index += buttonIndex === 0 ? -1 : 1;
      update();
      render();
    });
    group.append(button);
    return button;
  });
  function update() {
    output.value = describe(values[index]);
    buttons[0].setAttribute('aria-disabled', String(index === 0));
    buttons[1].setAttribute('aria-disabled', String(index === values.length - 1));
  }
  container.append(output, group);
  update();
  return { get value() { return values[index]; }, update };
}

const approachLabels = { group: 'Distance au point étudié', back: 'Plus loin', forward: 'Plus près' };

function customYRange({ a, radius, left, right, value }) {
  const samples = [];
  for (const [direction, fn] of [[-1, left], [1, right]]) {
    if (!fn) continue;
    for (let i = 1; i <= 60; i++) {
      const y = fn(a + direction * radius * i / 60);
      if (Number.isFinite(y) && Math.abs(y) < 1e12) samples.push(y);
    }
  }
  samples.sort((a, b) => a - b);
  const tail = Math.floor(samples.length * 0.06);
  const min = Math.min(samples[tail] ?? 0, value ?? Infinity);
  const max = Math.max(samples[samples.length - 1 - tail] ?? 0, value ?? -Infinity);
  const padding = Math.max(0.5, (max - min) * 0.16, Math.abs(min) * 1e-12, Math.abs(max) * 1e-12);
  return [min - padding, max + padding];
}

function customEndpoint(fn, a, direction, radius, frame) {
  const delta = direction * radius * 1e-5;
  const near = fn(a + delta / 2);
  const farther = fn(a + delta);
  const check = fn(a + delta * 0.13);
  if (![near, farther, check].every(Number.isFinite)) return null;
  const estimate = 2 * near - farther;
  const tolerance = (frame[1] - frame[0]) * 0.002;
  return Math.abs(near - farther) < tolerance && Math.abs(estimate - check) < tolerance
    && estimate >= frame[0] && estimate <= frame[1] ? estimate : null;
}

function bootCustomExample(settings, embedded) {
  const section = byId('exemple-personnalise');
  section.hidden = false;
  byId('custom-example-title').textContent = settings?.title || 'Exemple personnalisé';
  const sharedLayout = ['animations-js', 'vrai-faux', 'videos-manim'];
  if (embedded || settings?.solo) {
    for (const id of sharedLayout) byId(id).hidden = true;
    document.querySelectorAll('.hero-actions a[href^="#"]').forEach((link) => { link.hidden = true; });
  }
  if (embedded) {
    document.body.classList.add('limit-embedded');
    const layout = byId('custom-example-layout');
    layout.prepend(layout.querySelector('.limit-figure'));
  }
  if (settings) byId('custom-example-edit').href = exampleLink(settings, './personnaliser.html').split('#')[0];

  let example;
  try {
    if (!settings) throw new Error('Cet exemple est illisible. Ouvre l’éditeur pour en créer un nouveau.');
    example = compileExample(settings);
  } catch (error) {
    byId('custom-example-layout').hidden = true;
    const feedback = byId('custom-example-error');
    feedback.hidden = false;
    feedback.textContent = error.message;
    return;
  }

  const { a, radius, left, right, value } = example;
  const shown = new Set(settings.show);
  const sides = [...section.querySelectorAll('[data-custom-side]')];
  const canvas = byId('custom-example-canvas');
  const observation = byId('custom-example-observation');
  const readings = byId('custom-example-values');
  const formula = byId('custom-example-formula');
  const point = byId('custom-example-point');
  const answer = byId('custom-answer');
  const reveal = byId('custom-reveal');
  const graphRange = [a - radius, a + radius];
  const yRange = Number.isFinite(value) && Math.abs(value) > 1e12
    ? customYRange({ ...example, value: null }) : customYRange(example);
  const endpoints = [
    left && customEndpoint(left, a, -1, radius, yRange),
    right && customEndpoint(right, a, 1, radius, yRange),
  ];
  let side = left && right ? 'both' : left ? 'left' : 'right';

  canvas.hidden = !shown.has('graph');
  observation.hidden = !shown.has('controls');
  formula.hidden = !shown.has('formula');
  point.hidden = !shown.has('pointValue');
  readings.hidden = !shown.has('values');
  byId('custom-example-sides').hidden = !shown.has('controls') || !left || !right;
  formula.replaceChildren(...(settings.mode === 'single'
    ? [createElement('div', { text: `f(x) = ${settings.expression}` })]
    : [
        createElement('div', { text: left ? `x < ${number(a)} : ${settings.left}` : `x < ${number(a)} : hors du domaine` }),
        createElement('div', { text: right ? `x > ${number(a)} : ${settings.right}` : `x > ${number(a)} : hors du domaine` }),
      ]));
  if (settings.mode === 'single' && settings.domain !== 'both') {
    const relation = settings.domain === 'left' ? '<' : '>';
    formula.append(createElement('div', { text: `Branche pour x ${relation} ${number(a)}` }));
  }
  byId('custom-example-target').textContent = `Limite en x = ${number(a)}`;
  point.textContent = value === null ? `f(${number(a)}) est indéfinie.` : `f(${number(a)}) = ${number(value)}`;
  answer.textContent = settings.answer;
  answer.hidden = !settings.answer.trim() || settings.answerMode !== 'always';
  reveal.hidden = !settings.answer.trim() || settings.answerMode !== 'reveal';
  reveal.addEventListener('click', () => {
    answer.hidden = !answer.hidden;
    reveal.setAttribute('aria-expanded', String(!answer.hidden));
    reveal.textContent = answer.hidden ? 'Afficher la correction' : 'Masquer la correction';
  });
  const distance = observationControl(
    observation, [0.5, 0.2, 0.1, 0.05, 0.01].map((fraction) => fraction * radius),
    (gap) => `Distance à ${number(a)} : ${number(gap)}`, draw, approachLabels
  );
  sides.forEach((button) => button.addEventListener('click', () => {
    side = button.dataset.customSide;
    draw();
  }));
  function draw() {
    const gap = distance.value;
    const samples = [];
    if (left && side !== 'right') samples.push(['left', a - gap, left(a - gap)]);
    if (right && side !== 'left') samples.push(['right', a + gap, right(a + gap)]);
    if (shown.has('graph')) {
      const plot = makePlot(canvas, graphRange, yRange, [], true);
      if (shown.has('guides')) plot.line(a, yRange[0], a, yRange[1], '#7a858e', 1, true);
      plot.curve(left, graphRange[0], a - radius * 1e-6, side === 'right' ? '#a4aeab' : colors.left, true);
      plot.curve(right, a + radius * 1e-6, graphRange[1], side === 'left' ? '#a4aeab' : colors.right, true);
      const marks = { points: shown.has('points'), guides: shown.has('guides') };
      for (const entry of samples) entry.push(plot.sample(entry[1], entry[2], colors[entry[0]], true, marks));
      if (shown.has('pointValue')) {
        for (const endpoint of endpoints) {
          if (typeof endpoint === 'number' && (value === null || Math.abs(endpoint - value) > 0.002 * (yRange[1] - yRange[0]))) {
            plot.point(a, endpoint, colors.axis, true, 5.5);
          }
        }
        if (value !== null && value >= yRange[0] && value <= yRange[1]) plot.point(a, value, colors.value, false, 5.5);
      }
      plot.finish();
      canvas.setAttribute('aria-label', `Courbe autour de x = ${number(a)}.`);
    }
    sides.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.customSide === side)));
    if (shown.has('values')) showSamples(readings, samples);
  }
  draw();
  if (shown.has('graph')) new ResizeObserver(draw).observe(canvas);
}

const notationCanvas = byId('notation-canvas');
const notationButtons = [...document.querySelectorAll('[data-notation-step]')];
const notationParts = [...document.querySelectorAll('[data-notation-part]')];
const notationDistance = observationControl(
  byId('notation-observation'), [0.5, 0.1, 0.01],
  (gap) => `Distance des abscisses à 2 : ${number(gap)}`, renderNotation, approachLabels
);
const notationExplanations = {
  inputs: 'x → 2 : on choisit des nombres de plus en plus proches de 2, à gauche et à droite. On garde x différent de 2.',
  images: 'f(x) : chaque abscisse choisie a une image. Depuis x, on monte jusqu’à la courbe, puis on lit la hauteur sur l’axe vertical.',
  result: '= 5 : plus les abscisses se rapprochent de 2, plus leurs images se rapprochent de 5. Ici, |f(x) − 5| = |x − 2| pour x ≠ 2.',
};
let notationStep = 'inputs';

function renderNotation() {
  const { a, left, right, leftLimit } = localExamples.hole;
  const gap = notationDistance.value;
  const leftX = a - gap;
  const rightX = a + gap;
  const leftY = left(leftX);
  const rightY = right(rightX);
  const plot = makePlot(notationCanvas, [0, 4], [-1, 8], [leftLimit]);

  plot.line(a, 0, a, leftLimit, '#7a858e', 1.3, true);
  if (notationStep === 'result') plot.line(0, leftLimit, 4, leftLimit, colors.value, 1.8, true);
  plot.curve(left, 0, a, colors.left);
  plot.curve(right, a, 4, colors.right);

  const samples = [['left', leftX, leftY], ['right', rightX, rightY]];
  for (const [side, x, image] of samples) {
    byId(`notation-${side}-x`).textContent = number(x);
    byId(`notation-${side}-y`).textContent = number(image);
    if (notationStep === 'inputs') plot.point(x, 0, colors[side], false, 4.5);
    else plot.sample(x, image, colors[side], true);
  }
  plot.point(a, leftLimit, colors.axis, true, 5.5);
  plot.finish();

  notationCanvas.setAttribute('aria-label', `Graphe de f : l’image de ${number(leftX)} est ${number(leftY)} et celle de ${number(rightX)} est ${number(rightY)}. Le point (2 ; 5) est exclu.`);
  byId('notation-values').dataset.step = notationStep;
  const explanation = byId('notation-explanation');
  const message = notationExplanations[notationStep];
  if (explanation.textContent !== message) explanation.textContent = message;
  notationParts.forEach((part) => part.classList.toggle('is-current', part.dataset.notationPart === notationStep));
  notationButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.notationStep === notationStep)));
}

notationButtons.forEach((button) => button.addEventListener('click', () => {
  notationStep = button.dataset.notationStep;
  renderNotation();
}));

const localCase = byId('local-case');
const localDistance = observationControl(
  byId('local-observation'), approachGaps,
  (gap) => `Distance des abscisses à ${localExamples[localCase.value].a} : ${number(gap)}`, renderLocal, approachLabels
);
const sideButtons = [...document.querySelectorAll('[data-limit-side]')];
let sideMode = 'both';

function renderLocal() {
  const example = localExamples[localCase.value];
  const { a, left, right, leftLimit, rightLimit, value, x, y } = example;
  const showLeft = left && sideMode !== 'right';
  const showRight = right && sideMode !== 'left';
  const gap = localDistance.value;
  const levels = [...new Set([leftLimit, rightLimit].filter((limit) => limit !== null))];
  const plot = makePlot(byId('local-canvas'), x, y, levels);
  plot.line(a, y[0], a, y[1], '#7a858e', 1.3, true);
  for (const limit of levels) plot.line(x[0], limit, x[1], limit, '#a0a9a3', 1, true);

  plot.curve(left, x[0], a - 0.00001, showLeft ? colors.left : '#a4aeab');
  plot.curve(right, a + 0.00001, x[1] - 0.00001, showRight ? colors.right : '#a4aeab');
  const samples = [];
  if (showLeft) samples.push(['left', a - gap, left(a - gap)]);
  if (showRight) samples.push(['right', a + gap, right(a + gap)]);
  samples.forEach(([side, t, v]) => plot.sample(t, v, colors[side], true));

  if (leftLimit !== null && leftLimit !== value) plot.point(a, leftLimit, colors.left, true, 6);
  if (rightLimit !== null && rightLimit !== value) {
    const color = rightLimit === leftLimit ? colors.axis : colors.right;
    plot.point(a, rightLimit, color, true, 6);
  }
  if (value !== null) plot.point(a, value, colors.value, false, 6);
  plot.finish();

  byId('local-canvas').setAttribute('aria-label', `${example.formula}. ${example.summary}`);
  byId('local-formula').textContent = example.formula;
  byId('local-left-title').textContent = `Gauche · x → ${a}⁻`;
  byId('local-right-title').textContent = `Droite · x → ${a}⁺`;
  byId('local-left').textContent = leftLimit === null ? 'Hors domaine' : number(leftLimit);
  byId('local-right').textContent = number(rightLimit);
  byId('local-value').textContent = value === null ? 'Indéfinie' : `f(${a}) = ${number(value)}`;
  const result = byId('local-result');
  if (result.textContent !== example.summary) result.textContent = example.summary;
  localDistance.update();
  sideButtons.forEach((button) => {
    button.disabled = left === null && button.dataset.limitSide === 'left';
    button.setAttribute('aria-pressed', String(button.dataset.limitSide === sideMode));
  });
  showSamples(byId('local-samples'), samples);
}

const verticalCase = byId('vertical-case');
const verticalDistance = observationControl(
  byId('vertical-observation'), approachGaps,
  (gap) => `Distance des abscisses à 1 : ${number(gap)}`, renderVertical, approachLabels
);

function renderVertical() {
  const same = verticalCase.value === 'same';
  const fn = same ? (x) => 1 / (x - 1) ** 2 : (x) => x / (x - 1);
  const plot = makePlot(byId('vertical-canvas'), [-3, 5], [-8, 8]);
  plot.line(1, -8, 1, 8, '#67419a', 1.7, true);
  plot.curve(fn, -3, 0.985, colors.left);
  plot.curve(fn, 1.015, 5, colors.right);

  const gap = verticalDistance.value;
  const samples = [['left', 1 - gap, fn(1 - gap)], ['right', 1 + gap, fn(1 + gap)]];
  const readings = samples.map(([side, x, y]) => [side, x, y, plot.sample(x, y, colors[side], true)]);
  plot.finish();
  showSamples(byId('vertical-samples'), readings);
  const summary = same
    ? 'À gauche et à droite : +∞. La limite en 1 vaut +∞.'
    : 'À gauche : −∞. À droite : +∞. Il n’y a pas de limite bilatérale en 1.';
  const result = byId('vertical-result');
  const explanation = `${summary} L’asymptote est x = 1 ; f(1) est indéfinie.`;
  if (result.textContent !== explanation) result.textContent = explanation;
  byId('vertical-canvas').setAttribute('aria-label', `Asymptote verticale en x = 1. ${summary}`);
}

const infinityCase = byId('infinity-case');
const infinityDistance = observationControl(
  byId('infinity-observation'), [8, 12, 16, 20, 23],
  (t) => `Abscisses : ${number(-t)} et ${number(t)}`, renderInfinity,
  { group: 'Distance à l’origine', back: 'Rapprocher de 0', forward: 'Éloigner de 0' }
);
const infinityExamples = {
  zero: {
    fn: (x) => (x - 1) / (x * x + 2), reference: () => 0, y: [-2, 2],
    summary: 'f(x) → 0 aux deux infinis. L’asymptote horizontale est y = 0. La courbe la traverse en x = 1.',
  },
  three: {
    fn: (x) => (3 * x + 2) / (x - 5), reference: () => 3, pole: 5, y: [-9, 12],
    summary: 'f(x) = (3 + 2/x) / (1 − 5/x) pour x ≠ 0 et x ≠ 5. Les termes en 1/x tendent vers 0 : l’asymptote est y = 3.',
  },
  diagonal: {
    fn: (x) => x + 1 + 4 / (x - 2), reference: (x) => x + 1, pole: 2, y: [-27, 27],
    summary: 'f(x) → +∞ à droite. Pourtant, l’écart signé f(x) − (x + 1) = 4/(x − 2) tend vers 0 : l’asymptote oblique est y = x + 1.',
  },
};

function renderInfinity() {
  const { fn, reference, pole, y, summary } = infinityExamples[infinityCase.value];
  const plot = makePlot(byId('infinity-canvas'), [-25, 25], y);
  plot.line(-25, reference(-25), 25, reference(25), colors.value, 1.7, true);
  if (pole === undefined) {
    plot.curve(fn, -25, 25, colors.right);
  } else {
    plot.curve(fn, -25, pole - 0.025, colors.left);
    plot.curve(fn, pole + 0.025, 25, colors.right);
  }

  const t = infinityDistance.value;
  const measure = (x, side) => {
    const value = fn(x);
    plot.line(x, reference(x), x, value, colors[side], 2);
    plot.sample(x, value, colors[side]);
    return createElement('span', {
      className: `limit-${side}`,
      text: `x = ${number(x)} · f(x) = ${number(value)} · écart = ${number(value - reference(x))}`,
    });
  };
  byId('infinity-samples').replaceChildren(measure(-t, 'left'), measure(t, 'right'));
  plot.finish();
  const result = byId('infinity-result');
  if (result.textContent !== summary) result.textContent = summary;
  byId('infinity-canvas').setAttribute('aria-label', summary);
}

const factorCase = byId('factor-case');
const factorNext = byId('factor-next');
const factorPrev = byId('factor-prev');
let factorStep = 0;

function renderFactor() {
  const { a, shift, numerator, factor } = factorExamples[factorCase.value];
  const limit = a + shift;
  const denominator = `x − ${a}`;
  const steps = [
    `En ${a}, le dénominateur est nul. La substitution donne la forme 0/0 ; f(${a}) est indéfinie.`,
    `Factoriser : ${numerator} = (${denominator})(${factor}).`,
    `Pour x ≠ ${a}, le facteur ${denominator} se simplifie. Il reste ${factor}.`,
    `Quand x → ${a}, ${factor} tend vers ${limit}. La limite vaut ${limit} et le trou reste en (${a} ; ${limit}).`,
  ];
  byId('factor-steps').replaceChildren(...steps.slice(0, factorStep + 1).map((text) => createElement('li', { text })));
  byId('factor-progress').textContent = `Étape ${factorStep + 1} sur ${steps.length}`;

  const canvas = byId('factor-canvas');
  const plot = makePlot(canvas, [-1, 5], [-1, 8]);
  const fn = (x) => x + shift;
  plot.line(a, -1, a, 8, '#7a858e', 1, true);
  plot.curve(fn, -1, a - 0.00001, colors.left);
  plot.curve(fn, a + 0.00001, 5, colors.right);
  plot.point(a, limit, colors.axis, true, 6);
  plot.finish();

  canvas.setAttribute('aria-label', `Droite ${factor}, avec un trou en (${a} ; ${limit}).`);
  byId('factor-domain').textContent = `Domaine du quotient : tous les réels sauf ${a}.`;
  factorPrev.disabled = factorStep === 0;
  factorNext.textContent = factorStep === 3 ? 'Recommencer' : 'Étape suivante';
}

const quizFeedback = byId('limit-quiz-feedback');
const quizPrev = byId('limit-quiz-prev');
const quizNext = byId('limit-quiz-next');
const answerButtons = [...document.querySelectorAll('[data-limit-answer]')];
const answers = new Map();
let questionIndex = 0;

function renderQuiz() {
  const [question, expected, explanation, example] = limitQuestions[questionIndex];
  const answer = answers.get(questionIndex);
  byId('limit-quiz-progress').textContent = `Question ${questionIndex + 1} sur ${limitQuestions.length}`;
  byId('limit-quiz-question').textContent = question;
  answerButtons.forEach((button) => button.setAttribute('aria-pressed', String(answer === (button.dataset.limitAnswer === 'true'))));
  quizFeedback.textContent = answer === undefined ? '' : `${answer === expected ? 'Bonne réponse.' : 'À revoir.'} ${explanation}`;
  if (answer !== undefined) {
    const link = createElement('a', {
      text: 'Voir le graphe',
      attrs: { href: example in infinityExamples ? '#limites-infini' : example === 'calcul' || example === 'compare' ? '#limites-calcul' : '#limites-laterales' },
    });
    link.addEventListener('click', () => {
      if (example in infinityExamples) {
        infinityCase.value = example;
        renderInfinity();
      } else if (example === 'calcul' || example === 'compare') {
        factorCase.value = example === 'calcul' ? 'exercise' : 'compare';
        factorStep = 3;
        renderFactor();
      } else {
        localCase.value = example;
        sideMode = 'both';
        renderLocal();
      }
    });
    quizFeedback.append(' ', link);
  }
  quizPrev.disabled = questionIndex === 0;
  quizNext.textContent = questionIndex === limitQuestions.length - 1 ? 'Recommencer' : 'Suivant';
}

localCase.addEventListener('change', () => {
  if (!localExamples[localCase.value].left && sideMode === 'left') sideMode = 'right';
  renderLocal();
});
sideButtons.forEach((button) => button.addEventListener('click', () => {
  sideMode = button.dataset.limitSide;
  renderLocal();
}));
verticalCase.addEventListener('change', renderVertical);
infinityCase.addEventListener('change', renderInfinity);
factorCase.addEventListener('change', () => { factorStep = 0; renderFactor(); });
factorPrev.addEventListener('click', () => {
  factorStep--;
  renderFactor();
  if (factorPrev.disabled) factorNext.focus();
});
factorNext.addEventListener('click', () => { factorStep = (factorStep + 1) % 4; renderFactor(); });
answerButtons.forEach((button) => button.addEventListener('click', () => {
  answers.set(questionIndex, button.dataset.limitAnswer === 'true');
  renderQuiz();
}));
quizPrev.addEventListener('click', () => {
  questionIndex--;
  renderQuiz();
  if (quizPrev.disabled) quizNext.focus();
});
quizNext.addEventListener('click', () => {
  questionIndex = (questionIndex + 1) % limitQuestions.length;
  if (questionIndex === 0) answers.clear();
  renderQuiz();
});

const plots = {
  'notation-canvas': renderNotation,
  'local-canvas': renderLocal,
  'vertical-canvas': renderVertical,
  'infinity-canvas': renderInfinity,
  'factor-canvas': renderFactor,
};
const resizeObserver = new ResizeObserver((entries) => {
  entries.forEach(({ target }) => plots[target.id]());
});
Object.entries(plots).forEach(([id, render]) => {
  render();
  resizeObserver.observe(byId(id));
});
renderQuiz();
const customParams = new URLSearchParams(location.search);
if (customParams.has('exemple')) bootCustomExample(exampleFromSearch(), customParams.get('apercu') === '1');
if (!byId('videos-manim').hidden) renderManimCards(byId('manim-list'), limitesContinuiteVideos);

import { customChapters, readCustomExercise } from './content/exercices-personnalises.js';
import { exampleLink } from './core/example-editor.js';
import { createElement as element } from './core/utils.js';
import { makePlot, number, colors } from './core/math-plot.js';
import { formatInterval } from './core/intervals.js';

const button = (text, primary = false) => element('button', {
  className: `btn btn-${primary ? 'primary' : 'secondary'}`, text, attrs: { type: 'button' },
});
const graphCanvas = (label) => element('canvas', {
  className: 'graph-canvas exercise-graph',
  attrs: { width: '520', height: '340', role: 'img', 'aria-label': label },
});
const status = (text, className = 'exercise-note') => element('p', { className, text, attrs: { role: 'status' } });

function renderNumberLine(canvas, { i, j, result }, visible) {
  const width = canvas.clientWidth || 520;
  const height = canvas.clientHeight || 240;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext('2d');
  ctx.scale(ratio, ratio);
  const values = [...new Set([i.start, i.end, j.start, j.end])].sort((a, b) => a - b);
  const min = values[0];
  const max = values.at(-1);
  const margin = (max - min || 1) * 0.1;
  const toX = (value) => 37 + (value - min + margin) / (max - min + 2 * margin) * (width - 63);
  const top = 19;
  const baseline = height - 31;
  const stroke = (x1, y1, x2, y2, color, size) => {
    ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = size;
    ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  };
  ctx.fillStyle = colors.axis;
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  stroke(33, baseline, width - 18, baseline, colors.axis, 1.5);
  for (const [index, value] of values.entries()) {
    const x = toX(value);
    ctx.setLineDash([3, 4]);
    stroke(x, 12, x, baseline - 1, colors.grid, 1);
    ctx.setLineDash([]);
    stroke(x, baseline - 4, x, baseline + 4, colors.axis, 1.5);
    if (values.every((other, otherIndex) => otherIndex === index || Math.abs(toX(other) - x) > 31) || index === 0 || index === values.length - 1) {
      ctx.fillText(number(value), x, baseline + 17 + (index === values.length - 1 && toX(max) - toX(min) < 38 ? 12 : 0));
    }
  }
  function draw(label, segments, row, color) {
    const y = top + row * (baseline - top) / 3.1;
    ctx.fillStyle = color;
    ctx.fillText(label, 18, y + 4);
    for (const { start, end, includeStart, includeEnd } of segments) {
      stroke(toX(start), y, toX(end), y, color, 3.8);
      for (const [bound, included] of [[start, includeStart], [end, includeEnd]]) {
        ctx.beginPath(); ctx.arc(toX(bound), y, 4.5, 0, 2 * Math.PI);
        ctx.fillStyle = included ? color : '#fff'; ctx.fill();
        ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
      }
    }
  }
  draw('I', [i], 0, colors.right);
  draw('J', [j], 1, colors.left);
  if (visible) draw('S', result, 2, colors.value);
  canvas.setAttribute('aria-label', `Droite graduée : I = ${formatInterval(i)}, J = ${formatInterval(j)}.`);
}

function correctionPanel(content, settings, draw) {
  const box = element('div', { className: 'exercise-correction', attrs: { id: 'exercise-correction' } });
  let visible = settings.answerMode === 'always';
  if (settings.answerMode === 'reveal') {
    const reveal = button('Afficher la correction', true);
    reveal.setAttribute('aria-controls', box.id);
    reveal.setAttribute('aria-expanded', 'false');
    reveal.addEventListener('click', () => {
      visible = !visible;
      reveal.textContent = visible ? 'Masquer la correction' : 'Afficher la correction';
      reveal.setAttribute('aria-expanded', String(visible));
      update();
    });
    content.append(reveal);
  }
  content.append(box);
  function update() {
    box.hidden = !visible;
    draw(box, visible);
  }
  return update;
}

function showEquation(content, exercise, settings) {
  const opts = new Set(settings.show);
  const initial = Array.isArray(exercise.initial) ? exercise.initial : [exercise.initial];
  content.append(element('div', { className: 'expression-display exercise-initial' },
    initial.map((line, index) => element('p', {
      className: settings.type === 'system' ? `exercise-line-${index}` : '', text: line,
    }))));
  const canvas = opts.has('graph') ? graphCanvas(exercise.numberLine ? 'Intervalles sur une droite graduée' : 'Représentation graphique de l’exercice') : null;
  if (canvas) content.append(canvas);
  let index = 0;
  let correctionVisible = false;
  const drawGraph = () => {
    if (!canvas) return;
    if (exercise.numberLine) {
      renderNumberLine(canvas, exercise.numberLine, correctionVisible);
      return;
    }
    const { x, y, series, points, focusY } = exercise.graph;
    const yRange = focusY === undefined ? y : [Math.min(y[0], focusY), Math.max(y[1], focusY)];
    const graph = makePlot(canvas, x, yRange, [], true);
    series.forEach(({ fn }, i) => graph.curve(fn, x[0], x[1], i ? colors.left : colors.right));
    if (correctionVisible) points.forEach(({ x, y }) => graph.point(x, y, colors.value));
    graph.finish();
  };
  const count = exercise.steps.length;
  const equation = status('', 'expression-display');
  const explanation = status('');
  const indicator = status('');
  const prev = button('Précédent');
  const next = button('Étape suivante', true);
  const update = correctionPanel(content, settings, (box, visible) => {
    correctionVisible = visible;
    const showSteps = opts.has('steps') && count > 1;
    const item = exercise.steps[showSteps ? index : count - 1];
    equation.textContent = item.line;
    explanation.textContent = item.explanation;
    indicator.textContent = `Étape ${index + 1} sur ${count}`;
    prev.setAttribute('aria-disabled', String(index === 0));
    next.textContent = index === count - 1 ? 'Recommencer' : 'Étape suivante';
    if (!box.childNodes.length) {
      if (showSteps) box.append(indicator);
      box.append(equation);
      if (opts.has('explanations')) box.append(explanation);
      if (showSteps) box.append(element('div', { className: 'exercise-actions' }, [prev, next]));
    }
    drawGraph();
  });
  prev.addEventListener('click', () => {
    if (index > 0) { index--; update(); }
  });
  next.addEventListener('click', () => { index = (index + 1) % count; update(); });
  update();
  if (canvas) new ResizeObserver(drawGraph).observe(canvas);
}

function showPolynomial(content, exercise, settings) {
  const opts = new Set(settings.show);
  const [min, max] = exercise.x;
  const span = max - min;
  const samples = Array.from({ length: 7 }, (_, index) => min + index * span / 6);
  const curveSamples = Array.from({ length: 121 }, (_, index) => exercise.fn(min + index * span / 120));
  const anchors = exercise.vertex && exercise.vertex.x >= min && exercise.vertex.x <= max ? [exercise.vertex.y] : [];
  const low = Math.min(0, exercise.level ?? 0, ...anchors, ...curveSamples);
  const high = Math.max(0, exercise.level ?? 0, ...anchors, ...curveSamples);
  const padding = Math.max(0.5, (high - low) * 0.12);
  const yRange = [low - padding, high + padding];
  let at = exercise.at ?? (min + max) / 2;
  let level = exercise.level ?? 0;
  let correctionVisible = false;
  const canvas = opts.has('graph') ? graphCanvas(`Courbe de f(x) = ${exercise.formula}`) : null;
  const imageField = element('input', { attrs: { type: 'number', step: 'any', min, max } });
  const levelField = element('input', { attrs: { type: 'number', step: 'any' } });
  const table = element('table', { className: 'exercise-table' });
  const readout = status('');
  content.append(element('p', { className: 'expression-display', text: `f(x) = ${exercise.formula}` }));
  if (canvas) content.append(canvas);
  if (opts.has('controls') && exercise.preimages) {
    imageField.value = at;
    levelField.value = level;
    content.append(element('div', { className: 'exercise-fields' }, [
      element('label', {}, ['Abscisse à lire', imageField]),
      element('label', {}, ['Niveau à retrouver', levelField]),
    ]), readout);
  } else if (exercise.preimages) {
    content.append(element('p', { text: `Calculer f(${number(at)}) et chercher les préimages de ${number(level)}.` }));
  }
  if (opts.has('table')) {
    table.append(element('thead', {}, [element('tr', {}, [
      element('th', { text: 'Abscisse x', attrs: { scope: 'col' } }),
      element('th', { text: 'Image f(x)', attrs: { scope: 'col' } }),
    ])]), element('tbody'));
    content.append(table);
  }

  function drawGraph() {
    if (!canvas) return;
    const plot = makePlot(canvas, exercise.x, yRange, [], true);
    plot.curve(exercise.fn, min, max, colors.right);
    if (opts.has('guides') && exercise.preimages) {
      plot.line(min, level, max, level, colors.left, 1.5, true);
      if (correctionVisible) {
        plot.sample(at, exercise.fn(at), colors.right, true);
        for (const x of exercise.preimages(level) ?? []) plot.point(x, level, colors.left);
      }
    }
    if (opts.has('guides') && correctionVisible) {
      const points = exercise.vertex ? [exercise.vertex] : (exercise.roots ?? []).map(({ x }) => ({ x, y: 0 }));
      points.filter(({ x }) => x >= min && x <= max).forEach(({ x, y }) => plot.point(x, y, colors.value));
    }
    plot.finish();
  }

  const answer = status('', 'expression-display');
  const explain = status(exercise.explanation ?? 'Un zéro de multiplicité paire touche l’axe, tandis qu’un zéro de multiplicité impaire le traverse.');
  const update = correctionPanel(content, settings, (box, visible) => {
    correctionVisible = visible;
    if (exercise.preimages && visible) {
      const roots = exercise.preimages(level);
      const preimages = roots === null ? 'toutes les abscisses du graphe'
        : roots.length ? roots.map(number).join(' ; ') : 'aucune';
      answer.textContent = `f(${number(at)}) ≈ ${number(exercise.fn(at))}. Préimages de ${number(level)} dans le graphe (lecture approchée) : ${preimages}.`;
    } else if (!exercise.preimages) {
      answer.textContent = exercise.answer ?? exercise.roots.map(({ label, multiplicity }) => `x = ${label} : multiplicité ${multiplicity}`).join(' · ');
    } else {
      answer.textContent = '';
    }
    if (!box.childNodes.length) {
      box.append(answer);
      if (opts.has('explanations')) box.append(explain);
    }
    if (opts.has('table')) table.tBodies[0].replaceChildren(...samples.map((x) => element('tr', {}, [
      element('td', { text: number(x) }), element('td', { text: number(exercise.fn(x)) }),
    ])));
    drawGraph();
  });
  const sync = () => {
    const x = imageField.valueAsNumber;
    const target = levelField.valueAsNumber;
    if (!Number.isFinite(x) || !Number.isFinite(target)) return;
    if (x < min || x > max || target < yRange[0] || target > yRange[1]) {
      readout.textContent = `Choisis x entre ${number(min)} et ${number(max)}, et un niveau entre ${number(yRange[0])} et ${number(yRange[1])}.`;
      return;
    }
    readout.textContent = '';
    at = x;
    level = target;
    update();
  };
  imageField.addEventListener('input', sync);
  levelField.addEventListener('input', sync);
  update();
  if (canvas) new ResizeObserver(drawGraph).observe(canvas);
}

export function showCustomExercise(chapter) {
  const params = new URLSearchParams(location.search);
  if (!params.has('exemple')) return false;
  const settings = readCustomExercise(chapter);
  const embedded = params.get('apercu') === '1';
  const solo = embedded || Boolean(settings?.solo);
  const shell = document.querySelector('.page-shell');
  const title = element('h2', { text: settings?.title.trim() || customChapters[chapter].types[settings?.type] || 'Exemple personnalisé' });
  const content = element('div', { className: 'exercise-content' });
  const custom = element('section', {
    className: 'platform-section algebra-lab custom-exercise', attrs: { id: 'exemple-personnalise' },
  }, [title, content]);
  const animations = document.getElementById('animations-js');
  animations.before(custom);
  if (solo) {
    document.body.classList.add('exercise-solo');
    animations.hidden = true;
    document.getElementById('videos-manim').hidden = true;
    shell.querySelectorAll('.hero-actions a[href^="#"]').forEach((link) => { link.hidden = true; });
  }
  if (embedded) document.body.classList.add('exercise-embedded');
  if (settings) document.getElementById('custom-exercise-edit').href = exampleLink(settings, './personnaliser.html').split('#')[0];
  try {
    if (!settings) throw new Error('Cet exemple est illisible. Ouvre l’éditeur pour le recréer.');
    const exercise = customChapters[chapter].compile(settings);
    if (chapter === 'equations') showEquation(content, exercise, settings);
    else showPolynomial(content, exercise, settings);
  } catch (error) {
    content.append(status(error.message));
  }
  if (location.hash === '#exemple-personnalise') custom.scrollIntoView();
  return solo;
}

import { operationsFonctionsBijectivesVideos } from './content/operations-fonctions-bijectives-videos.js';
import { VERSION_LABEL, RELEASE_DATE } from './core/version.js';

const COLORS = {
  blue: '#176b87',
  orange: '#d96c3f',
  green: '#2f855a',
  ink: '#4d5968',
  grid: '#dfe5de',
  red: '#c94747',
};

const versionNode = document.getElementById('site-version');
const releaseNode = document.getElementById('release-date');
const manimListNode = document.getElementById('manim-list');

if (versionNode) versionNode.textContent = VERSION_LABEL;
if (releaseNode) releaseNode.textContent = RELEASE_DATE;

function numberValue(id) {
  return Number(document.getElementById(id)?.value || 0);
}

function formatNumber(value, digits = 2) {
  if (!Number.isFinite(value)) return 'non défini';
  const rounded = Math.round(value * 10 ** digits) / 10 ** digits;
  return Number.isInteger(rounded)
    ? String(rounded)
    : String(rounded).replace('.', ',');
}

function coordinatePlane(canvas, ranges = {}) {
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  const xMin = ranges.xMin ?? -6;
  const xMax = ranges.xMax ?? 6;
  const yMin = ranges.yMin ?? -6;
  const yMax = ranges.yMax ?? 6;
  const xScale = width / (xMax - xMin);
  const yScale = height / (yMax - yMin);
  const toX = (x) => (x - xMin) * xScale;
  const toY = (y) => height - (y - yMin) * yScale;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;

  for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x += 1) {
    ctx.beginPath();
    ctx.moveTo(toX(x), 0);
    ctx.lineTo(toX(x), height);
    ctx.stroke();
  }
  for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y += 1) {
    ctx.beginPath();
    ctx.moveTo(0, toY(y));
    ctx.lineTo(width, toY(y));
    ctx.stroke();
  }

  ctx.strokeStyle = COLORS.ink;
  ctx.fillStyle = COLORS.ink;
  ctx.lineWidth = 2.5;
  if (yMin <= 0 && yMax >= 0) {
    ctx.beginPath();
    ctx.moveTo(0, toY(0));
    ctx.lineTo(width - 9, toY(0));
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(width - 9, toY(0) - 5);
    ctx.lineTo(width, toY(0));
    ctx.lineTo(width - 9, toY(0) + 5);
    ctx.fill();
  }
  if (xMin <= 0 && xMax >= 0) {
    ctx.beginPath();
    ctx.moveTo(toX(0), height);
    ctx.lineTo(toX(0), 9);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(toX(0) - 5, 9);
    ctx.lineTo(toX(0), 0);
    ctx.lineTo(toX(0) + 5, 9);
    ctx.fill();
  }

  ctx.font = '600 12px Inter, system-ui, sans-serif';
  ctx.fillText('x', width - 17, Math.min(height - 8, toY(0) + 18));
  ctx.fillText('y', Math.max(8, toX(0) + 9), 16);

  return { ctx, width, height, xMin, xMax, yMin, yMax, toX, toY };
}

function plotCurve(env, fn, color, options = {}) {
  const { ctx, width, xMin, xMax, yMin, yMax, toY } = env;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = options.lineWidth || 3.5;
  ctx.setLineDash(options.dashed ? [9, 7] : []);
  ctx.beginPath();
  let drawing = false;

  for (let px = 0; px <= width; px += 1) {
    const x = xMin + (px / width) * (xMax - xMin);
    const y = fn(x);
    const inRange = Number.isFinite(y) && y >= yMin - 1 && y <= yMax + 1;
    if (!inRange) {
      drawing = false;
      continue;
    }
    const py = toY(y);
    if (!drawing) {
      ctx.moveTo(px, py);
      drawing = true;
    } else {
      ctx.lineTo(px, py);
    }
  }
  ctx.stroke();
  ctx.restore();
}

function drawDot(env, x, y, color, radius = 6) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return;
  if (x < env.xMin || x > env.xMax || y < env.yMin || y > env.yMax) return;
  env.ctx.fillStyle = color;
  env.ctx.beginPath();
  env.ctx.arc(env.toX(x), env.toY(y), radius, 0, Math.PI * 2);
  env.ctx.fill();
  env.ctx.strokeStyle = '#ffffff';
  env.ctx.lineWidth = 2;
  env.ctx.stroke();
}

function dashedGuide(env, x1, y1, x2, y2, color = COLORS.ink) {
  env.ctx.save();
  env.ctx.strokeStyle = color;
  env.ctx.lineWidth = 2;
  env.ctx.setLineDash([7, 6]);
  env.ctx.beginPath();
  env.ctx.moveTo(env.toX(x1), env.toY(y1));
  env.ctx.lineTo(env.toX(x2), env.toY(y2));
  env.ctx.stroke();
  env.ctx.restore();
}

function drawSignedHeightArrow(env, x, startY, endY, color, label, labelSide = 1) {
  if (![x, startY, endY].every(Number.isFinite)) return;
  const ctx = env.ctx;
  const px = env.toX(x);
  const start = env.toY(startY);
  const end = env.toY(endY);
  const direction = Math.sign(end - start) || 1;
  const headSize = 8;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(px, start);
  ctx.lineTo(px, end);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(px, end);
  ctx.lineTo(px - headSize, end - direction * headSize);
  ctx.lineTo(px + headSize, end - direction * headSize);
  ctx.closePath();
  ctx.fill();

  ctx.font = '800 13px Inter, system-ui, sans-serif';
  ctx.textAlign = labelSide > 0 ? 'left' : 'right';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#ffffff';
  const labelX = px + labelSide * 13;
  const labelY = (start + end) / 2;
  ctx.strokeText(label, labelX, labelY);
  ctx.fillStyle = color;
  ctx.fillText(label, labelX, labelY);
  ctx.restore();
}

function operationFunctions() {
  const f = (x) => 0.25 * x * x - 2;
  const g = (x) => 0.75 * x + 1;
  return { f, g };
}

function renderOperation() {
  const operation = document.getElementById('function-operation').value;
  const x = numberValue('operation-x');
  const { f, g } = operationFunctions();
  const definitions = {
    sum: { symbol: '+', name: 'f + g', fn: (t) => f(t) + g(t), join: (a, b) => a + b },
    difference: { symbol: '−', name: 'f − g', fn: (t) => f(t) - g(t), join: (a, b) => a - b },
    product: { symbol: '·', name: 'f · g', fn: (t) => f(t) * g(t), join: (a, b) => a * b },
    quotient: { symbol: '/', name: 'f / g', fn: (t) => Math.abs(g(t)) < 0.025 ? NaN : f(t) / g(t), join: (a, b) => Math.abs(b) < 0.025 ? NaN : a / b },
  };
  const current = definitions[operation];
  const fx = f(x);
  const gx = g(x);
  const result = current.join(fx, gx);
  const domainNote = operation === 'quotient' ? '<small>Condition : g(x) ≠ 0, donc x ≠ −4/3.</small>' : '';
  const sumExplanation = operation === 'sum'
    ? `
      <span class="height-step text-orange">g(${formatNumber(x)}) = ${formatNumber(gx)} : ${gx >= 0 ? 'on monte' : 'on descend'} de ${formatNumber(Math.abs(gx))}.</span>
      <span class="height-step text-blue">f(${formatNumber(x)}) = ${formatNumber(fx)} : ${fx >= 0 ? 'on ajoute cette hauteur' : `la valeur est négative, on retire ${formatNumber(Math.abs(fx))}`}. </span>
      <strong class="height-step text-green">Hauteur finale : ${formatNumber(result)}.</strong>`
    : '';
  document.getElementById('operation-result').innerHTML = `
    <div class="function-formula-line">
      <strong>(${current.name})(${formatNumber(x)})</strong> =
      <span class="text-blue">${formatNumber(fx)}</span> ${current.symbol}
      <span class="text-orange">${formatNumber(gx)}</span> =
      <span class="text-green">${formatNumber(result)}</span>
    </div>${sumExplanation}${domainNote}`;

  const env = coordinatePlane(document.getElementById('operation-canvas'), { xMin: -6, xMax: 6, yMin: -8, yMax: 8 });
  plotCurve(env, f, COLORS.blue, { lineWidth: 3 });
  plotCurve(env, g, COLORS.orange, { lineWidth: 3 });
  plotCurve(env, current.fn, COLORS.green, { lineWidth: 4 });
  if (operation === 'sum') {
    drawSignedHeightArrow(env, x, 0, gx, COLORS.orange, `g(x) = ${formatNumber(gx)}`, -1);
    drawSignedHeightArrow(env, x, gx, result, COLORS.blue, `f(x) = ${formatNumber(fx)}`, 1);
  } else {
    dashedGuide(env, x, 0, x, result, COLORS.green);
  }
  drawDot(env, x, fx, COLORS.blue, 5);
  drawDot(env, x, gx, COLORS.orange, 5);
  drawDot(env, x, result, COLORS.green, 7);
}

function pipelineStage(label, value, className) {
  return `<div class="pipeline-stage ${className}"><span>${label}</span><strong>${formatNumber(value)}</strong></div>`;
}

function renderComposition() {
  const order = document.getElementById('composition-order').value;
  const x = numberValue('composition-x');
  const f = (value) => value * value;
  const g = (value) => value + 2;
  const gof = order === 'gof';
  const middle = gof ? f(x) : g(x);
  const result = gof ? g(middle) : f(middle);
  const firstName = gof ? 'f : carré' : 'g : + 2';
  const secondName = gof ? 'g : + 2' : 'f : carré';
  const expression = gof ? 'g(f(x)) = x² + 2' : 'f(g(x)) = (x + 2)²';
  const calculation = gof
    ? `g(f(${formatNumber(x)})) = g(${formatNumber(middle)}) = ${formatNumber(result)}`
    : `f(g(${formatNumber(x)})) = f(${formatNumber(middle)}) = ${formatNumber(result)}`;

  document.getElementById('composition-pipeline').innerHTML = `
    ${pipelineStage('entrée x', x, 'pipeline-input')}
    <span class="pipeline-arrow">→</span>
    ${pipelineStage(firstName, middle, gof ? 'pipeline-blue' : 'pipeline-orange')}
    <span class="pipeline-arrow">→</span>
    ${pipelineStage(secondName, result, gof ? 'pipeline-orange' : 'pipeline-blue')}`;
  document.getElementById('composition-result').innerHTML = `<strong>${expression}</strong><span>${calculation}</span>`;

  const env = coordinatePlane(document.getElementById('composition-canvas'), { xMin: -4, xMax: 4, yMin: -2, yMax: 28 });
  const composed = gof ? (value) => value * value + 2 : (value) => (value + 2) ** 2;
  plotCurve(env, composed, COLORS.green, { lineWidth: 4 });
  dashedGuide(env, x, 0, x, result, COLORS.green);
  drawDot(env, x, result, COLORS.green, 7);
}

function renderTransformation() {
  const mode = document.getElementById('transform-mode').value;
  const k = numberValue('transform-k');
  const base = (x) => 0.5 * x * x - 2;
  const options = {
    vertical: {
      fn: (x) => base(x) + k,
      formula: `F(x) = f(x) ${k >= 0 ? '+' : '−'} ${formatNumber(Math.abs(k))}`,
      explanation: `${k >= 0 ? 'Translation vers le haut' : 'Translation vers le bas'} de ${formatNumber(Math.abs(k))}.`,
    },
    scale: {
      fn: (x) => k * base(x),
      formula: `F(x) = ${formatNumber(k)} · f(x)`,
      explanation: `Toutes les ordonnées sont multipliées par ${formatNumber(k)}.`,
    },
    horizontal: {
      fn: (x) => base(x - k),
      formula: `F(x) = f(x ${k >= 0 ? '−' : '+'} ${formatNumber(Math.abs(k))})`,
      explanation: `${k >= 0 ? 'Translation vers la droite' : 'Translation vers la gauche'} de ${formatNumber(Math.abs(k))}.`,
    },
  };
  const current = options[mode];
  document.getElementById('transform-result').innerHTML = `<strong>${current.formula}</strong><span>${current.explanation}</span>`;
  const env = coordinatePlane(document.getElementById('transform-canvas'), { xMin: -7, xMax: 7, yMin: -8, yMax: 10 });
  plotCurve(env, base, COLORS.blue, { lineWidth: 3 });
  plotCurve(env, current.fn, COLORS.green, { lineWidth: 4 });
}

function renderBijection() {
  const selected = document.getElementById('bijection-case').value;
  const slider = document.getElementById('bijection-y');
  if (selected === 'square-positive' && Number(slider.value) < 0) slider.value = '0';
  const y = Number(slider.value);
  const env = coordinatePlane(document.getElementById('bijection-canvas'), { xMin: -4, xMax: 4, yMin: -2, yMax: 8 });
  let intersections = [];
  let message = '';
  let bijective = false;

  if (selected === 'affine') {
    plotCurve(env, (x) => 2 * x + 1, COLORS.blue, { lineWidth: 4 });
    intersections = [(y - 1) / 2];
    bijective = true;
    message = `Au niveau y = ${formatNumber(y)}, il existe exactement un antécédent : x = ${formatNumber(intersections[0])}.`;
  } else if (selected === 'square') {
    plotCurve(env, (x) => x * x, COLORS.blue, { lineWidth: 4 });
    if (y > 0) intersections = [-Math.sqrt(y), Math.sqrt(y)];
    if (y === 0) intersections = [0];
    message = intersections.length === 0
      ? `y = ${formatNumber(y)} n’a aucun antécédent.`
      : `y = ${formatNumber(y)} possède ${intersections.length} antécédent${intersections.length > 1 ? 's' : ''} : ${intersections.map((x) => formatNumber(x)).join(' et ')}.`;
  } else {
    env.ctx.fillStyle = 'rgba(217, 108, 63, 0.08)';
    env.ctx.fillRect(0, 0, env.toX(0), env.height);
    plotCurve(env, (x) => x < 0 ? NaN : x * x, COLORS.blue, { lineWidth: 4 });
    intersections = y >= 0 ? [Math.sqrt(y)] : [];
    bijective = true;
    message = `Sur ℝ₊, y = ${formatNumber(y)} possède un seul antécédent : x = ${formatNumber(intersections[0])}.`;
  }

  dashedGuide(env, env.xMin, y, env.xMax, y, COLORS.orange);
  intersections.forEach((x) => drawDot(env, x, y, COLORS.green, 7));
  const status = document.getElementById('bijection-status');
  status.className = `bijection-status ${bijective ? 'bijection-yes' : 'bijection-no'}`;
  status.innerHTML = `<strong>${bijective ? 'Fonction bijective' : 'Fonction non bijective'}</strong><span>${message}</span>`;
}

function renderInverse() {
  const selected = document.getElementById('inverse-case').value;
  const slider = document.getElementById('inverse-x');
  if (selected === 'affine') {
    slider.min = '-1';
    slider.max = '3';
  } else {
    slider.min = '0';
    slider.max = '3';
    if (Number(slider.value) < 0) slider.value = '0';
  }
  const x = Number(slider.value);
  const isAffine = selected === 'affine';
  const f = isAffine ? (value) => 2 * value + 1 : (value) => value < 0 ? NaN : value * value;
  const inverse = isAffine ? (value) => (value - 1) / 2 : (value) => value < 0 ? NaN : Math.sqrt(value);
  const y = f(x);
  const formula = isAffine ? 'f⁻¹(x) = (x − 1) / 2' : 'f⁻¹(x) = √x';
  document.getElementById('inverse-result').innerHTML = `
    <strong>${formula}</strong>
    <span>f(${formatNumber(x)}) = ${formatNumber(y)}, puis f⁻¹(${formatNumber(y)}) = ${formatNumber(inverse(y))}. On retrouve x.</span>`;

  const env = coordinatePlane(document.getElementById('inverse-canvas'), { xMin: -2, xMax: 10, yMin: -2, yMax: 10 });
  plotCurve(env, f, COLORS.blue, { lineWidth: 4 });
  plotCurve(env, inverse, COLORS.orange, { lineWidth: 4 });
  plotCurve(env, (value) => value, COLORS.ink, { lineWidth: 2, dashed: true });
  dashedGuide(env, x, y, y, x, COLORS.green);
  drawDot(env, x, y, COLORS.blue, 7);
  drawDot(env, y, x, COLORS.orange, 7);
}

function renderVideoCards() {
  if (!manimListNode) return;
  manimListNode.innerHTML = '';
  operationsFonctionsBijectivesVideos.slice().sort((a, b) => a.order - b.order).forEach((video) => {
    const card = document.createElement('article');
    card.className = 'manim-card';
    const preview = document.createElement('div');
    preview.className = 'manim-preview';
    const player = document.createElement('video');
    player.src = video.videoPath;
    player.className = 'manim-player';
    player.controls = true;
    player.preload = 'metadata';
    preview.append(player);
    const content = document.createElement('div');
    content.className = 'manim-card-content';
    content.innerHTML = `
      <p class="section-kicker">Opérations et bijections</p>
      <h3>${video.title}</h3>
      <p>${video.description}</p>
      <div class="card-links">
        <a class="btn btn-primary" href="${video.videoPath}">Voir la vidéo</a>
        <a class="btn btn-secondary" href="${video.sourcePath}">Code source</a>
      </div>`;
    card.append(preview, content);
    manimListNode.append(card);
  });
}

document.getElementById('function-operation')?.addEventListener('change', renderOperation);
document.getElementById('operation-x')?.addEventListener('input', renderOperation);
document.getElementById('composition-order')?.addEventListener('change', renderComposition);
document.getElementById('composition-x')?.addEventListener('input', renderComposition);
document.getElementById('transform-mode')?.addEventListener('change', renderTransformation);
document.getElementById('transform-k')?.addEventListener('input', renderTransformation);
document.getElementById('bijection-case')?.addEventListener('change', renderBijection);
document.getElementById('bijection-y')?.addEventListener('input', renderBijection);
document.getElementById('inverse-case')?.addEventListener('change', renderInverse);
document.getElementById('inverse-x')?.addEventListener('input', renderInverse);

renderOperation();
renderComposition();
renderTransformation();
renderBijection();
renderInverse();
renderVideoCards();

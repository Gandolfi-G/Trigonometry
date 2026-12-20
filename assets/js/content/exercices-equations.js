import { parsePolynomial, display, zero, fraction, neg, sum, times, over } from '../core/polynomial.js';
import { formatInterval, formatIntervalCollection, intervalIntersection, intervalUnion, intervalDifference } from '../core/intervals.js';
import { number } from '../core/math-plot.js';

export const equationTypes = {
  linear: 'Équation du premier degré', quadratic: 'Discriminant et équation du second degré',
  system: 'Système de deux équations', intervals: 'Opérations sur les intervalles', inequality: 'Inéquation et signes',
};
export const equationOptions = { graph: 'Graphe ou droite graduée', steps: 'Étapes de résolution', explanations: 'Explications' };
export const equationDefaults = {
  title: '', type: 'linear', left: '4x + 6', right: '2x + 18', model: 'x^2 - 5x + 6',
  first: '2x + 1', second: '-x + 4', i: '[1;5]', j: ']3;8]',
  operation: 'intersection', sign: '≤', answerMode: 'reveal', show: Object.keys(equationOptions), solo: true,
};

const numeric = (value) => Number(value.n) / Number(value.d);
const scalar = (value) => display([value]);
const inverse = { '<': '>', '≤': '≥', '>': '<', '≥': '≤' };
const step = (line, explanation) => ({ line, explanation });
const graphCenter = (values) => {
  const positions = [0, ...values];
  const min = Math.min(...positions);
  const max = Math.max(...positions);
  const margin = Math.max(2, (max - min) * 0.15);
  return [min - margin, max + margin];
};
const plot = (poly) => {
  const coefficients = poly.map(numeric);
  return (x) => coefficients.reduceRight((value, coefficient) => value * x + coefficient, 0);
};

function polynomial(text, label, max) {
  const poly = parsePolynomial(text, label);
  if (poly.length - 1 > max) throw new Error(`${label} : utilise une expression de degré ${max} au maximum.`);
  return poly;
}

function difference(first, second) {
  const result = Array.from({ length: Math.max(first.length, second.length) }, (_, index) =>
    sum(first[index] ?? zero, neg(second[index] ?? zero)));
  while (result.length > 1 && !result.at(-1).n) result.pop();
  return result;
}

function integerRoot(value) {
  let low = 0n;
  let high = 1n;
  while (high * high <= value) high *= 2n;
  while (high - low > 1n) {
    const middle = (low + high) / 2n;
    if (middle * middle <= value) low = middle;
    else high = middle;
  }
  return low * low === value ? low : null;
}

export function quadraticInfo(poly) {
  const [c, b = zero, a = zero] = poly;
  const delta = sum(times(b, b), neg(times(fraction(4n), times(a, c))));
  const twiceA = times(fraction(2n), a);
  const center = over(neg(b), twiceA);
  const height = over(neg(delta), times(fraction(4n), a));
  if (delta.n < 0n) return { delta, center, height, roots: [] };
  if (!delta.n) return { delta, center, height, roots: [{ x: numeric(center), label: scalar(center) }] };
  const n = integerRoot(delta.n);
  const d = integerRoot(delta.d);
  const root = n === null || d === null ? null : fraction(n, d);
  const radical = Math.sqrt(numeric(delta));
  const stable = -0.5 * (numeric(b) + (b.n < 0n ? -radical : radical));
  const roots = root ? [neg(root), root].map((signed) => {
    const value = over(sum(neg(b), signed), twiceA);
    return { x: numeric(value), label: scalar(value) };
  }).sort((l, r) => l.x - r.x) : [stable / numeric(a), numeric(c) / stable]
    .sort((l, r) => l - r).map((x) => ({ x, label: number(x), approximate: true }));
  return { delta, center, height, roots };
}

function graph(series, points, ranges, extra = {}) {
  const x = graphCenter(ranges);
  const samples = series.flatMap(({ fn }) => [fn(x[0]), fn(0), fn(x[1])]);
  return { series, points, x, y: graphCenter([...samples, ...points.map(({ y }) => y)]), ...extra };
}

function solutionSet(roots) {
  if (!roots.length) return 'S = ∅';
  return roots.some((root) => root.approximate)
    ? `Solutions approchées : ${roots.map((root) => root.label).join(' et ')}`
    : `S = {${roots.map((root) => root.label).join(' ; ')}}`;
}

function linear(settings) {
  const left = polynomial(settings.left, 'Membre gauche', 1);
  const right = polynomial(settings.right, 'Membre droit', 1);
  const [b, a = zero] = difference(left, right);
  const initial = `${display(left)} = ${display(right)}`;
  const isolate = `${display([zero, a])} = ${scalar(neg(b))}`;
  const root = a.n ? over(neg(b), a) : null;
  const points = root ? [{ x: numeric(root), y: plot(left)(numeric(root)) }] : [];
  return { initial, steps: [
    step(isolate, 'Regroupe les termes en x à gauche et les constantes à droite.'),
    step(root ? `x = ${scalar(root)}` : b.n ? 'S = ∅' : 'S = ℝ',
      root ? `Divise les deux membres par ${scalar(a)}.` : b.n ? 'Les deux constantes sont différentes.' : 'L’égalité est vraie pour tout réel.'),
  ], graph: graph([{ fn: plot(left) }, { fn: plot(right) }], points, points.map(({ x }) => x)) };
}

function quadratic(settings) {
  const poly = polynomial(settings.model, 'Expression', 2);
  if (poly.length !== 3) throw new Error('Choisis un terme en x² de coefficient non nul.');
  const { delta, center, height, roots } = quadraticInfo(poly);
  const vertex = { x: numeric(center), y: numeric(height) };
  const points = roots.map(({ x }) => ({ x, y: 0 }));
  return { initial: `${display(poly)} = 0`, steps: [
    step(`Δ = b² − 4ac = ${scalar(delta)}`, 'Calcule le discriminant avec les coefficients de l’expression réduite.'),
    ...(roots.some((root) => root.approximate) ? [step('x₁,₂ = (−b ± √Δ) / (2a)', 'Substitue les coefficients dans la formule des racines.')] : []),
    step(solutionSet(roots), roots.length === 2 ? 'La parabole coupe l’axe des abscisses en deux points.'
      : roots.length === 1 ? 'Le sommet touche l’axe des abscisses. La racine est double.' : 'La parabole ne coupe pas l’axe des abscisses.'),
  ], graph: graph([{ fn: plot(poly) }], points, [vertex.x, ...points.map(({ x }) => x)], { focusY: vertex.y }) };
}

function system(settings) {
  const first = polynomial(settings.first, 'Droite 1', 1);
  const second = polynomial(settings.second, 'Droite 2', 1);
  const [b, a = zero] = difference(first, second);
  const x = a.n ? over(neg(b), a) : null;
  const y = x ? sum(times(first[1] ?? zero, x), first[0]) : null;
  const points = x ? [{ x: numeric(x), y: numeric(y) }] : [];
  return { initial: [`y = ${display(first)}`, `y = ${display(second)}`], steps: [
    step(`${display(first)} = ${display(second)}`, 'Au point d’intersection, les deux expressions donnent la même ordonnée.'),
    step(x ? `(x ; y) = (${scalar(x)} ; ${scalar(y)})` : b.n ? 'S = ∅' : 'Une infinité de solutions',
      x ? 'Résous l’égalité pour x, puis remplace x dans l’une des deux formules.' : b.n ? 'Les droites sont parallèles et distinctes.' : 'Les deux droites sont confondues.'),
  ], graph: graph([{ fn: plot(first) }, { fn: plot(second) }], points, points.map(({ x: abscissa }) => abscissa)) };
}

function readInterval(text, label) {
  const match = /^([\[\]])\s*([^;]+);([^;]+?)\s*([\[\]])$/.exec(text.trim());
  if (!match) throw new Error(`${label} : écris les bornes avec un point-virgule, par exemple ]1 ; 5].`);
  const read = (part) => {
    const poly = polynomial(part.trim(), label, 0);
    const value = numeric(poly[0]);
    if (Math.abs(value) > 1e6) throw new Error(`${label} : utilise des bornes entre −1 000 000 et 1 000 000.`);
    return value;
  };
  const start = read(match[2]);
  const end = read(match[3]);
  const includeStart = match[1] === '[';
  const includeEnd = match[4] === ']';
  if (start > end || (start === end && !(includeStart && includeEnd))) {
    throw new Error(`${label} : choisis un intervalle non vide avec des bornes dans l’ordre.`);
  }
  return { start, end, includeStart, includeEnd };
}

const intervalModes = {
  intersection: ['I ∩ J', (i, j) => [intervalIntersection(i, j)], 'Garde les points qui appartiennent aux deux intervalles.'],
  union: ['I ∪ J', intervalUnion, 'Garde les points qui appartiennent à au moins un intervalle.'],
  difference: ['I ∖ J', intervalDifference, 'Enlève de I les points qui appartiennent aussi à J.'],
};

function intervals(settings) {
  const i = readInterval(settings.i, 'Intervalle I');
  const j = readInterval(settings.j, 'Intervalle J');
  const [label, apply, explanation] = intervalModes[settings.operation];
  const result = apply(i, j).filter((interval) => !interval.empty);
  return {
    initial: [`I = ${formatInterval(i)}`, `J = ${formatInterval(j)}`, `Calculer ${label}`],
    steps: [step(`${label} = ${formatIntervalCollection(result)}`, explanation)],
    numberLine: { i, j, result },
  };
}

function inequalitySolution(poly, roots, relation) {
  const wanted = relation === '>' || relation === '≥' ? 1 : -1;
  const include = relation === '≤' || relation === '≥';
  const degree = poly.length - 1;
  const leading = poly.at(-1).n < 0n ? -1 : poly.at(-1).n > 0n ? 1 : 0;
  if (!roots.length) return wanted === leading || (include && !leading) ? 'ℝ' : '∅';
  const labels = roots.map((root) => root.label);
  if (degree === 1) return wanted === leading ? `${include ? '[' : ']'}${labels[0]} ; +∞[` : `]−∞ ; ${labels[0]}${include ? ']' : '['}`;
  if (roots.length === 1) return wanted === leading
    ? include ? 'ℝ' : `ℝ ∖ {${labels[0]}}`
    : include ? `{${labels[0]}}` : '∅';
  return wanted === leading
    ? `]−∞ ; ${labels[0]}${include ? ']' : '['} ∪ ${include ? '[' : ']'}${labels[1]} ; +∞[`
    : `${include ? '[' : ']'}${labels[0]} ; ${labels[1]}${include ? ']' : '['}`;
}

function inequality(settings) {
  const left = polynomial(settings.left, 'Membre gauche', 2);
  const right = polynomial(settings.right, 'Membre droit', 2);
  const poly = difference(left, right);
  const [c, b] = poly;
  const info = poly.length === 3 ? quadraticInfo(poly) : null;
  const bound = poly.length === 2 ? over(neg(c), b) : null;
  const roots = info?.roots ?? (bound ? [{ x: numeric(bound), label: scalar(bound) }] : []);
  const initial = `${display(left)} ${settings.sign} ${display(right)}`;
  const points = roots.map(({ x }) => ({ x, y: 0 }));
  const steps = [step(`${display(poly)} ${settings.sign} 0`, 'Soustrais le membre droit des deux côtés pour étudier un seul signe.')];
  if (bound) steps.push(step(`x ${b.n < 0n ? inverse[settings.sign] : settings.sign} ${scalar(bound)}`,
    b.n < 0n ? 'La division par un nombre négatif renverse le sens de l’inégalité.' : 'Divise par le coefficient positif de x.'));
  else if (info) steps.push(step(solutionSet(roots), 'Les racines séparent les intervalles de signe. Une racine double ne change pas le signe.'));
  steps.push(step(`S = ${inequalitySolution(poly, roots, settings.sign)}${roots.some((root) => root.approximate) ? ' (bornes approchées)' : ''}`,
    'Garde les abscisses du signe demandé. Une inégalité large inclut les zéros.'));
  return { initial, steps, graph: graph([{ fn: plot(poly) }], points, points.map(({ x }) => x)) };
}

const builders = { linear, quadratic, system, intervals, inequality };
export const compileEquationExercise = (settings) => builders[settings.type](settings);

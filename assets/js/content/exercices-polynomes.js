import { display, parsePolynomial, zero } from '../core/polynomial.js';
import { quadraticInfo } from './exercices-equations.js';

export const polynomialTypes = {
  representations: 'Expression, tableau et courbe', images: 'Images et préimages',
  affine: 'Fonction affine ou constante', vertex: 'Sommet et optimisation', zeros: 'Zéros et multiplicité',
};
export const polynomialOptions = {
  graph: 'Courbe', table: 'Tableau de valeurs', guides: 'Points et pointillés de lecture',
  controls: 'Commandes de lecture', explanations: 'Explications',
};
export const polynomialDefaults = {
  title: '', type: 'representations', model: 'x² − 4', zeros: '−2:1 ; 1:2', scale: '1',
  min: '−5', max: '5', image: '2', level: '0',
  answerMode: 'reveal', show: Object.keys(polynomialOptions), solo: true,
};

const numeric = ({ n, d }) => Number(n) / Number(d);
const scalar = (value) => display([value]);

function constant(text, label) {
  const parsed = parsePolynomial(text, label);
  if (parsed.length !== 1) throw new Error(`${label} : saisis un nombre.`);
  const value = numeric(parsed[0]);
  if (Math.abs(value) > 10000) throw new Error(`${label} : utilise une valeur entre −10 000 et 10 000.`);
  return parsed[0];
}

function factored(settings) {
  const coefficient = constant(settings.scale, 'Coefficient');
  if (!coefficient.n) throw new Error('Choisis un coefficient non nul.');
  const roots = [];
  const labels = new Set();
  for (const token of settings.zeros.split(';')) {
    const [point, power, extra] = token.split(':');
    if (extra !== undefined || !power || !/^\s*[1-6]\s*$/.test(power)) {
      throw new Error('Écris chaque zéro suivi de sa multiplicité, par exemple −2:1 ; 1:2.');
    }
    const value = constant(point, 'Zéro');
    const label = scalar(value);
    if (labels.has(label)) throw new Error('Renseigne chaque zéro une seule fois.');
    labels.add(label);
    roots.push({ x: numeric(value), label, multiplicity: Number(power) });
  }
  if (roots.reduce((sum, root) => sum + root.multiplicity, 0) > 6) throw new Error('La somme des multiplicités doit être au plus 6.');
  const factors = roots.map(({ label, multiplicity }) => {
    const difference = label === '0' ? 'x' : label.startsWith('−') ? `x + ${label.slice(1)}` : `x − ${label}`;
    return `(${difference})${['', '', '²', '³', '⁴', '⁵', '⁶'][multiplicity]}`;
  });
  const formula = [scalar(coefficient) === '1' ? '' : scalar(coefficient), ...factors].filter(Boolean).join(' · ');
  const fn = (x) => roots.reduce((value, root) => value * (x - root.x) ** root.multiplicity, numeric(coefficient));
  return { formula, fn, roots };
}

// Between critical points the curve is monotone. Include the critical
// points when searching, so a tangency is found as well as a crossing.
function rootsInWindow(coefficients, min, max) {
  const scale = Math.max(...coefficients.map(Math.abs));
  if (!scale || coefficients.length === 1) return [];
  const c = coefficients.map((coefficient) => coefficient / scale);
  if (c.length === 2) {
    const root = -c[0] / c[1];
    return root >= min && root <= max ? [root] : [];
  }
  const valueAt = (x) => c.reduceRight((value, coefficient) => value * x + coefficient, 0);
  const errorAt = (x) => 64 * Number.EPSILON * c.reduceRight((value, coefficient) => value * Math.abs(x) + Math.abs(coefficient), 0);
  const critical = rootsInWindow(c.slice(1).map((coefficient, n) => coefficient * (n + 1)), min, max);
  const points = [min, ...critical.filter((x) => x > min && x < max), max];
  const roots = points.filter((x) => Math.abs(valueAt(x)) <= errorAt(x));
  for (let i = 1; i < points.length; i++) {
    let left = points[i - 1];
    let right = points[i];
    const leftValue = valueAt(left);
    const rightValue = valueAt(right);
    if (Math.abs(leftValue) <= errorAt(left) || Math.abs(rightValue) <= errorAt(right)
      || Math.sign(leftValue) === Math.sign(rightValue)) continue;
    if (left < 0 && right > 0 && c[0] === 0) {
      roots.push(0);
      continue;
    }
    for (let iteration = 0; iteration < 55; iteration++) {
      const middle = (left + right) / 2;
      if (Math.sign(valueAt(middle)) === Math.sign(leftValue)) left = middle;
      else right = middle;
    }
    roots.push((left + right) / 2);
  }
  return roots.sort((a, b) => a - b);
}

export function compilePolynomialExercise(settings) {
  const min = numeric(constant(settings.min, 'Borne minimale'));
  const max = numeric(constant(settings.max, 'Borne maximale'));
  if (max - min < 0.1) throw new Error('L’intervalle doit être croissant et avoir une largeur d’au moins 0,1.');
  const x = [min, max];
  if (settings.type === 'zeros') return { ...factored(settings), x };
  const poly = parsePolynomial(settings.model, 'Fonction');
  if (settings.type === 'affine' && poly.length > 2) throw new Error('Utilise une fonction affine de la forme ax + b.');
  if (settings.type === 'vertex' && poly.length !== 3) throw new Error('Le sommet s’étudie sur une expression du second degré.');
  const coefficients = poly.map(numeric);
  const fn = (t) => coefficients.reduceRight((value, coefficient) => value * t + coefficient, 0);
  const basic = { formula: display(poly), fn, x };
  if (settings.type === 'affine') return {
    ...basic, answer: `Pente : ${scalar(poly[1] ?? zero)}. Ordonnée à l’origine : ${scalar(poly[0])}.`,
    explanation: 'La pente indique la variation de f(x) quand x augmente de 1. L’ordonnée à l’origine est f(0).',
  };
  if (settings.type === 'vertex') {
    const { center, height } = quadraticInfo(poly);
    const maximum = poly[2].n < 0n;
    return {
      ...basic, vertex: { x: numeric(center), y: numeric(height) },
      answer: `Sommet : (${scalar(center)} ; ${scalar(height)}). ${maximum ? 'Maximum' : 'Minimum'} sur ℝ : ${scalar(height)}.`,
      explanation: 'L’abscisse du sommet vaut −b/(2a). On calcule ensuite son image.',
    };
  }
  if (settings.type === 'images') {
    const at = numeric(constant(settings.image, 'Abscisse à lire'));
    const level = numeric(constant(settings.level, 'Niveau à retrouver'));
    if (at < min || at > max) throw new Error('L’abscisse à lire doit être comprise entre les bornes du graphe.');
    const preimages = (y) => {
      if (coefficients.length === 1) return coefficients[0] === y ? null : [];
      const shifted = coefficients.slice();
      shifted[0] -= y;
      return rootsInWindow(shifted, min, max);
    };
    return { ...basic, at, level, preimages, explanation: 'Une image se lit verticalement. Les préimages sont les abscisses des intersections avec la droite horizontale.' };
  }
  return { ...basic, answer: poly.length === 1 && poly[0].n === 0n ? 'f est le polynôme nul.' : `Degré du polynôme : ${poly.length - 1}.`,
    explanation: 'Le tableau associe une abscisse et son image. Chaque paire fournit les coordonnées d’un point de la courbe.' };
}

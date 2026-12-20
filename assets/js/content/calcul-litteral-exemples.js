import { parseMathExpression } from '../core/math-expression.js';

import { gcd, fraction, zero, neg, times, over, isZero, add, multiply, parsePolynomial, readPolynomial, display } from '../core/polynomial.js';

export const algebraTypes = {
  expand: 'Développer et réduire',
  identity: 'Identités remarquables',
  factor: 'Factoriser par un facteur commun',
  divide: 'Division polynomiale',
};

export const algebraOptions = {
  diagram: 'Schéma ou division posée',
  steps: 'Étapes de calcul',
  explanations: 'Explications',
};

export const defaultAlgebraExample = {
  title: '', type: 'expand', multiplier: '3', inner: '3x + 4',
  identity: 'plus', a: '2x', b: '3',
  polynomial: '6x + 9', dividend: 'x² + 5x + 6', divisor: 'x + 2',
  answerMode: 'reveal', show: Object.keys(algebraOptions), solo: true,
};


const signSafe = (text) => text.startsWith('−') ? `(${text})` : text;
const signedJoin = (terms) => terms.map((term, index) => {
  if (!index) return term;
  return term.startsWith('−') ? ` − ${term.slice(1)}` : ` + ${term}`;
}).join('') || '0';
const numberValue = ({ n, d }) => Number(n) / Number(d);
const step = (line, explanation) => ({ line, explanation });
const displayInput = (text) => text.trim().replace(/\*\*/g, '^').replace(/\s*[*×·]\s*/g, ' · ').replaceAll('-', '−');

function sumTerms(node, sign = 1n) {
  if (node.type === 'BinaryExpression' && ['+', '-'].includes(node.operator)) {
    return [...sumTerms(node.left, sign), ...sumTerms(node.right, node.operator === '-' ? -sign : sign)];
  }
  const term = readPolynomial(node);
  return [sign < 0n ? term.map(neg) : term];
}

function expandExample(settings) {
  const k = parsePolynomial(settings.multiplier, 'Facteur extérieur');
  if (k.length !== 1) throw new Error('Le facteur extérieur doit être un nombre.');
  const inner = parsePolynomial(settings.inner, 'Expression entre parenthèses');
  const initial = `${signSafe(display(k))} · (${displayInput(settings.inner)})`;
  const terms = sumTerms(parseMathExpression(settings.inner));
  const products = terms.map((term) => `${signSafe(display(k))} · (${display(term)})`);
  const reduced = display(multiply(k, inner));
  const calculated = signedJoin(terms.map((term) => display(multiply(k, term))));
  const diagram = inner.length === 2 && [k[0], ...inner].every((coefficient) => coefficient.n > 0n)
    && terms.length === 2 && terms.some((term) => term.length === 2 && term[0].n === 0n) && terms.some((term) => term.length === 1)
    ? { type: 'rectangle', a: numberValue(inner[1]), b: numberValue(inner[0]), height: display(k),
        labels: [display([zero, inner[1]]), display([inner[0]])],
        pieces: [display([zero, times(k[0], inner[1])]), display([times(k[0], inner[0])])] }
    : null;
  return { initial, diagram, steps: [
    step(products.join(' + '), 'Multiplie chaque terme de la parenthèse par le facteur extérieur.'),
    step(calculated, 'Calcule chaque produit.'),
    ...(calculated === reduced ? [] : [step(reduced, 'Regroupe les termes de même degré.')]),
  ] };
}

function identityExample(settings) {
  const a = parsePolynomial(settings.a, 'Expression A');
  const b = parsePolynomial(settings.b, 'Expression B');
  const first = `(${display(a)})`;
  const second = `(${display(b)})`;
  const operator = settings.identity === 'plus' ? '+' : '−';
  const difference = settings.identity === 'difference';
  const initial = difference ? `${first}² − ${second}²` : `(${first} ${operator} ${second})²`;
  const a2 = multiply(a, a);
  const b2 = multiply(b, b);
  const middle = difference ? [zero] : multiply([fraction(operator === '+' ? 2n : -2n)], multiply(a, b));
  const developed = add(add(a2, middle), difference ? b2.map(neg) : b2);
  const formula = difference ? '(A − B) · (A + B)' : `A² ${operator} 2AB + B²`;
  const substituted = difference
    ? `(${display(add(a, b.map(neg)))}) · (${display(add(a, b))})`
    : signedJoin([a2, middle, b2].filter((poly) => !isZero(poly)).map((poly) =>
        poly.filter((term) => term.n !== 0n).length > 1 ? `(${display(poly)})` : display(poly)));
  const diagram = settings.identity === 'plus' && a.length === 1 && b.length === 1 && a[0].n > 0n && b[0].n > 0n
    ? { type: 'square', a: numberValue(a[0]), b: numberValue(b[0]), labels: [display(a), display(b)] }
    : null;
  return { initial, diagram, steps: [
    step(formula, 'Repère A et B, puis applique l’identité remarquable.'),
    step(substituted, difference ? 'Remplace A et B dans les deux facteurs et réduis chaque parenthèse.' : 'Calcule les deux carrés et le double produit.'),
    ...(!difference ? [step(display(developed), 'Regroupe les termes de même degré.')] : []),
  ] };
}

function factorExample(settings) {
  const poly = parsePolynomial(settings.polynomial, 'Expression à factoriser');
  const initial = display(poly);
  if (isZero(poly)) return { initial, steps: [step('0', 'Tous les termes s’annulent : l’expression est identiquement nulle.')] };
  const power = poly.findIndex((value) => value.n !== 0n);
  const numerator = poly.reduce((common, value) => gcd(common, value.n), 0n);
  const denominator = poly.reduce((common, value) => common / gcd(common, value.d) * value.d, 1n);
  const factor = fraction(poly.at(-1).n < 0n ? -numerator : numerator, denominator);
  const common = display(Array(power).fill(zero).concat(factor));
  const remainder = poly.slice(power).map((coefficient) => over(coefficient, factor));
  if (common === '1') return { initial, steps: [step(initial, 'Les termes n’ont pas de facteur commun autre que 1 dans cette décomposition.')] };
  return { initial, steps: [
    step(`Facteur commun : ${common}`, 'Cherche le facteur numérique commun et la plus petite puissance de x présente.'),
    step(display(remainder), `Divise chaque terme par ${common} pour trouver ce qui reste dans la parenthèse.`),
    step(`${signSafe(common)} · (${display(remainder)})`, 'Place le facteur commun devant la parenthèse.'),
  ] };
}

function divisionExample(settings) {
  const dividend = parsePolynomial(settings.dividend, 'Dividende');
  const divisor = parsePolynomial(settings.divisor, 'Diviseur');
  if (isZero(divisor)) throw new Error('Le diviseur doit être un polynôme non nul.');
  const steps = [];
  const rows = [];
  let remainder = dividend;
  let quotient = [zero];
  while (!isZero(remainder) && remainder.length >= divisor.length) {
    const degree = remainder.length - divisor.length;
    const coefficient = over(remainder.at(-1), divisor.at(-1));
    const term = Array(degree).fill(zero).concat(coefficient);
    const product = multiply(term, divisor);
    quotient = add(quotient, term);
    const leading = (poly) => display(Array(poly.length - 1).fill(zero).concat(poly.at(-1)));
    const leadingDivision = `${leading(remainder)} ÷ (${leading(divisor)}) = ${display(term)}`;
    remainder = add(remainder, product.map(neg));
    rows.push({ product: display(product), remainder: display(remainder) });
    steps.push({ ...step(leadingDivision, `Multiplie le diviseur par ${display(term)} et soustrais ${display(product)}. Il reste ${display(remainder)}.`),
      quotient: display(quotient), rows: [...rows] });
  }
  const result = `Quotient : ${display(quotient)}. Reste : ${display(remainder)}.`;
  steps.push({ ...step(result, 'Le reste est nul ou de degré strictement inférieur à celui du diviseur.'),
    quotient: display(quotient), rows: [...rows] });
  return { initial: `(${display(dividend)}) ÷ (${display(divisor)})`,
    diagram: { type: 'division', dividend: display(dividend), divisor: display(divisor) }, steps };
}

const builders = { expand: expandExample, identity: identityExample, factor: factorExample, divide: divisionExample };

export function compileAlgebra(settings) {
  return builders[settings.type](settings);
}

export function algebraFromSearch(search = window.location.search) {
  const input = new URLSearchParams(search).get('exemple');
  if (!input || input.length > 3000) return null;
  try {
    const raw = JSON.parse(input);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const settings = { ...defaultAlgebraExample };
    for (const key of ['title', 'multiplier', 'inner', 'a', 'b', 'polynomial', 'dividend', 'divisor']) {
      if (typeof raw[key] === 'string') settings[key] = raw[key].slice(0, key === 'title' ? 60 : 120);
    }
    if (Object.hasOwn(algebraTypes, raw.type)) settings.type = raw.type;
    if (['plus', 'minus', 'difference'].includes(raw.identity)) settings.identity = raw.identity;
    if (['reveal', 'always', 'hidden'].includes(raw.answerMode)) settings.answerMode = raw.answerMode;
    if (Array.isArray(raw.show)) settings.show = Object.keys(algebraOptions).filter((key) => raw.show.includes(key));
    if (typeof raw.solo === 'boolean') settings.solo = raw.solo;
    return settings;
  } catch {
    return null;
  }
}

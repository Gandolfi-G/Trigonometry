import { parseMathExpression } from './math-expression.js';

const degreeLimit = 6;

export function gcd(a, b) {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b !== 0n) [a, b] = [b, a % b];
  return a;
}

export function fraction(n, d = 1n) {
  if (!d) throw new Error('La division par zéro est indéfinie.');
  if (d < 0n) return fraction(-n, -d);
  const common = gcd(n, d);
  const normalized = { n: n / common, d: d / common };
  if (String(normalized.n).length > 32 || String(normalized.d).length > 32) {
    throw new Error('Ces coefficients sont trop grands pour une animation lisible.');
  }
  return normalized;
}

export const zero = fraction(0n);
export const one = fraction(1n);
export const neg = ({ n, d }) => ({ n: -n, d });
export const sum = (a, b) => fraction(a.n * b.d + b.n * a.d, a.d * b.d);
export const times = (a, b) => fraction(a.n * b.n, a.d * b.d);
export const over = (a, b) => fraction(a.n * b.d, a.d * b.n);
const clean = (poly) => {
  while (poly.length > 1 && poly.at(-1).n === 0n) poly.pop();
  return poly;
};
export const isZero = (poly) => poly.length === 1 && poly[0].n === 0n;

export function add(a, b) {
  return clean(Array.from({ length: Math.max(a.length, b.length) }, (_, index) =>
    sum(a[index] ?? zero, b[index] ?? zero)));
}

export function multiply(a, b) {
  if (isZero(a) || isZero(b)) return [zero];
  const length = a.length + b.length - 1;
  if (length > degreeLimit + 1) throw new Error(`Utilise un polynôme de degré ${degreeLimit} au maximum.`);
  const product = Array(length).fill(zero);
  a.forEach((value, i) => b.forEach((other, j) => { product[i + j] = sum(product[i + j], times(value, other)); }));
  return clean(product);
}

function decimalLiteral(raw) {
  const match = /^(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/.exec(raw);
  if (!match || Math.abs(Number(match[3] ?? 0)) > 12) throw new Error('Écris un nombre simple, par exemple 2,5 ou 3/2.');
  const digits = (match[1] || '0') + (match[2] || '');
  const scale = (match[2]?.length ?? 0) - Number(match[3] ?? 0);
  return scale >= 0 ? fraction(BigInt(digits), 10n ** BigInt(scale)) : fraction(BigInt(digits) * 10n ** BigInt(-scale));
}

export function readPolynomial(node) {
  if (node.type === 'Literal' && typeof node.value === 'number') return [decimalLiteral(node.raw)];
  if (node.type === 'Identifier' && node.name === 'x') return [zero, one];
  if (node.type === 'UnaryExpression' && ['+', '-'].includes(node.operator)) {
    const value = readPolynomial(node.argument);
    return node.operator === '-' ? value.map(neg) : value;
  }
  if (node.type === 'BinaryExpression') {
    if (node.operator === '**' && node.left.type === 'UnaryExpression' && !node.left.grouped) {
      return readPolynomial({ ...node.left, argument: { ...node, left: node.left.argument } });
    }
    const left = readPolynomial(node.left);
    const right = readPolynomial(node.right);
    switch (node.operator) {
      case '+': return add(left, right);
      case '-': return add(left, right.map(neg));
      case '*': return multiply(left, right);
      case '/':
        if (right.length === 1) return left.map((coefficient) => over(coefficient, right[0]));
        break;
      case '**': {
        const exponent = right[0];
        if (right.length !== 1 || exponent.d !== 1n || exponent.n < 0n || exponent.n > BigInt(degreeLimit)) {
          throw new Error(`L’exposant doit être un entier de 0 à ${degreeLimit}.`);
        }
        let value = [one];
        for (let i = 0; i < Number(exponent.n); i++) value = multiply(left, value);
        return value;
      }
    }
  }
  throw new Error('Utilise un polynôme en x. Les fractions sont possibles pour les coefficients.');
}

export function parsePolynomial(text, label) {
  try { return readPolynomial(parseMathExpression(text)); }
  catch (error) { throw new Error(`${label} : ${error.message}`); }
}

function monomial(coefficient, exponent) {
  const variable = ['', 'x', 'x²', 'x³', 'x⁴', 'x⁵', 'x⁶'][exponent];
  if (coefficient.d === 1n) return (variable && coefficient.n === 1n ? '' : String(coefficient.n)) + variable;
  const plain = `${coefficient.n}/${coefficient.d}`;
  return variable ? `(${plain})${variable}` : plain;
}

export function display(poly) {
  const terms = [];
  for (let i = poly.length - 1; i >= 0; i--) {
    const coefficient = poly[i];
    if (coefficient.n === 0n) continue;
    const minus = coefficient.n < 0n;
    terms.push((minus ? (terms.length ? ' − ' : '−') : (terms.length ? ' + ' : '')) + monomial(minus ? neg(coefficient) : coefficient, i));
  }
  return terms.join('') || '0';
}

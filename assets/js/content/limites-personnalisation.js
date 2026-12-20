import { parseMathExpression } from '../core/math-expression.js';
export { exampleLink } from '../core/example-editor.js';

export const customOptions = {
  graph: 'Graphe',
  formula: 'Formule',
  controls: 'Boutons d’approche et choix du côté',
  points: 'Points mobiles',
  guides: 'Pointillés de lecture',
  values: 'Abscisses et images',
  pointValue: 'Valeur de f(a)',
};

export const defaultExample = {
  title: 'Un trou en 2', mode: 'single', expression: '(x² − 4) / (x − 2)',
  left: '-1', right: '1', domain: 'both', a: '2', radius: '3',
  pointMode: 'formula', point: '4', answerMode: 'reveal',
  answer: '',
  show: Object.keys(customOptions), solo: true,
};

const functions = new Map(Object.entries({
  sqrt: Math.sqrt, abs: Math.abs, sin: Math.sin, cos: Math.cos,
  tan: Math.tan, exp: Math.exp, ln: Math.log, log10: Math.log10,
  floor: Math.floor, ceil: Math.ceil,
}));
const operations = new Map([
  ['+', (a, b) => a + b], ['-', (a, b) => a - b],
  ['*', (a, b) => a * b], ['/', (a, b) => b === 0 ? NaN : a / b], ['**', (a, b) => a ** b],
]);
const constants = new Map([['pi', Math.PI], ['e', Math.E]]);

function evaluator(node) {
  switch (node.type) {
    case 'Literal':
      if (typeof node.value === 'number' && Number.isFinite(node.value)) return () => node.value;
      break;
    case 'Identifier':
      if (node.name === 'x') return (x) => x;
      if (constants.has(node.name)) return () => constants.get(node.name);
      throw new Error(`Symbole inconnu : ${node.name}.`);
    case 'UnaryExpression': {
      if (!['-', '+'].includes(node.operator)) break;
      const read = evaluator(node.argument);
      return node.operator === '-' ? (x) => -read(x) : read;
    }
    case 'BinaryExpression': {
      const operation = operations.get(node.operator);
      if (!operation) break;
      if (node.operator === '**' && node.left.type === 'UnaryExpression' && !node.left.grouped) {
        return evaluator({ ...node.left, argument: { ...node, left: node.left.argument } });
      }
      const left = evaluator(node.left);
      const right = evaluator(node.right);
      return (x) => {
        const a = left(x);
        const b = right(x);
        return Number.isFinite(a) && Number.isFinite(b) ? operation(a, b) : NaN;
      };
    }
    case 'CallExpression': {
      const fn = node.callee.type === 'Identifier' && functions.get(node.callee.name);
      if (!fn || node.arguments.length !== 1 || node.optional) {
        throw new Error('Choisis une fonction reconnue avec un seul argument, par exemple sqrt(x).');
      }
      const argument = evaluator(node.arguments[0]);
      return (x) => {
        const value = argument(x);
        return Number.isFinite(value) ? fn(value) : NaN;
      };
    }
  }
  throw new Error('Utilise des nombres, x, les opérateurs + − × ÷ ^ et des parenthèses.');
}

export function parseFormula(formula) {
  return evaluator(parseMathExpression(formula));
}

function decimal(text, label, min, max) {
  const normalized = text.trim().replaceAll('−', '-').replace(',', '.');
  const value = Number(normalized);
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized) || value < min || value > max) {
    throw new Error(`${label} : saisis un nombre entre ${min} et ${max}.`);
  }
  return value;
}

export function compileExample(settings) {
  const a = decimal(settings.a, 'Abscisse a', -10000, 10000);
  const radius = decimal(settings.radius, 'Largeur de chaque côté', 0.1, 100);
  const compile = (formula, label) => {
    try { return parseFormula(formula); }
    catch (error) { throw new Error(`${label} : ${error.message}`); }
  };
  const single = settings.mode === 'single' ? compile(settings.expression, 'Formule') : null;
  const left = single ? settings.domain !== 'right' && single : settings.left.trim() && compile(settings.left, 'Formule à gauche');
  const right = single ? settings.domain !== 'left' && single : settings.right.trim() && compile(settings.right, 'Formule à droite');
  if (!left && !right) throw new Error('Renseigne au moins une formule à gauche ou à droite.');
  const computed = settings.pointMode === 'formula' ? single?.(a) : undefined;
  const value = settings.pointMode === 'manual'
    ? decimal(settings.point, 'Valeur au point', -1000000, 1000000)
    : Number.isFinite(computed) ? computed : null;
  return { a, radius, left, right, value };
}

export const customStorageKey = 'limites-mes-exemples-v1';

export function exampleFromSearch(search = window.location.search) {
  const params = new URLSearchParams(search);
  if (!params.has('exemple')) return null;
  try {
    const encoded = params.get('exemple');
    if (encoded.length > 4000) return null;
    const raw = JSON.parse(encoded);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const settings = { ...defaultExample };
    for (const [key, limit] of Object.entries({
      title: 60, expression: 120, left: 120, right: 120, a: 20, radius: 20, point: 20, answer: 450,
    })) {
      if (typeof raw?.[key] === 'string') settings[key] = raw[key].slice(0, limit);
    }
    for (const [key, values] of Object.entries({
      mode: ['single', 'piecewise'], domain: ['left', 'right', 'both'],
      pointMode: ['formula', 'undefined', 'manual'], answerMode: ['reveal', 'always', 'hidden'],
    })) {
      if (values.includes(raw?.[key])) settings[key] = raw[key];
    }
    if (settings.mode === 'piecewise' && settings.pointMode === 'formula') settings.pointMode = 'undefined';
    if (Array.isArray(raw?.show)) settings.show = Object.keys(customOptions).filter((key) => raw.show.includes(key));
    if (typeof raw?.solo === 'boolean') settings.solo = raw.solo;
    return settings;
  } catch {
    return null;
  }
}

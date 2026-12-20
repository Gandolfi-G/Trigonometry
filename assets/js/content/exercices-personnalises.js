import { equationDefaults, equationOptions, equationTypes, compileEquationExercise } from './exercices-equations.js';
import { polynomialDefaults, polynomialOptions, polynomialTypes, compilePolynomialExercise } from './exercices-polynomes.js';

export const customChapters = {
  equations: {
    defaults: equationDefaults, options: equationOptions, types: equationTypes, compile: compileEquationExercise,
    choices: { operation: ['intersection', 'union', 'difference'], sign: ['<', '≤', '>', '≥'] },
  },
  polynomes: {
    defaults: polynomialDefaults, options: polynomialOptions, types: polynomialTypes, compile: compilePolynomialExercise,
    choices: {},
  },
};

export function readCustomExercise(chapter, search = location.search) {
  const { defaults, options, types, choices } = customChapters[chapter];
  const encoded = new URLSearchParams(search).get('exemple');
  if (!encoded || encoded.length > 3000) return null;
  try {
    const raw = JSON.parse(encoded);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const result = { ...defaults };
    const enums = { type: Object.keys(types), answerMode: ['always', 'reveal', 'hidden'], ...choices };
    for (const [key, value] of Object.entries(defaults)) {
      if (Object.hasOwn(enums, key)) {
        if (enums[key].includes(raw[key])) result[key] = raw[key];
      } else if (typeof value === 'string' && typeof raw[key] === 'string') {
        result[key] = raw[key].slice(0, key === 'title' ? 60 : 120);
      }
    }
    if (typeof raw.solo === 'boolean') result.solo = raw.solo;
    if (Array.isArray(raw.show)) result.show = Object.keys(options).filter((key) => raw.show.includes(key));
    return result;
  } catch {
    return null;
  }
}

import { Jsep } from '../vendor/jsep.js';

// Keep parentheses so an ungrouped leading sign can bind after a power.
class FormulaParser extends Jsep {
  gobbleGroup() {
    const node = super.gobbleGroup();
    if (node) node.grouped = true;
    return node;
  }
}

export function parseMathExpression(formula) {
  const expression = formula.trim().toLowerCase()
    .replaceAll('−', '-').replaceAll('×', '*').replaceAll('·', '*').replaceAll('÷', '/')
    .replaceAll('²', '^2').replaceAll('³', '^3').replaceAll('π', 'pi')
    .replace(/[⁰¹⁴⁵⁶⁷⁸⁹]/g, (digit) => '^' + '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(digit))
    .replace(/(?<=\d),(?=\d)/g, '.').replaceAll('^', '**')
    .replace(/(?<=[\d)])\s*(?=x\b|\()/g, '*').replace(/\bx\s*(?=\()/g, 'x*');
  if (!expression || formula.length > 120 || expression.includes('..') || !/^[a-z0-9+*/(). \t-]+$/.test(expression)) {
    throw new Error('Saisis une formule en x, par exemple (x^2 - 4)/(x - 2).');
  }
  let node;
  try {
    node = new FormulaParser(expression).parse();
  } catch {
    throw new Error('Formule incomplète. Vérifie les parenthèses et les opérations.');
  }
  return node;
}

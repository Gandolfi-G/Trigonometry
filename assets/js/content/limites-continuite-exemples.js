const line = (x) => x + 3;
const nearTwo = { a: 2, left: line, right: line, leftLimit: 5, rightLimit: 5, x: [-1, 5], y: [-1, 8] };

export const localExamples = {
  hole: {
    ...nearTwo, value: null,
    formula: 'f(x) = (x² + x − 6) / (x − 2), pour x ≠ 2',
    summary: 'Les deux côtés tendent vers 5. La limite en 2 existe et vaut 5. Le cercle vide indique que f(2) est indéfinie.',
  },
  relocated: {
    ...nearTwo, value: 7,
    formula: 'f(x) = x + 3 pour x ≠ 2 ; f(2) = 7',
    summary: 'La limite en 2 vaut toujours 5. Comme f(2) = 7, la fonction est discontinue en 2.',
  },
  filled: {
    ...nearTwo, value: 5,
    formula: 'f(x) = x + 3, y compris pour x = 2',
    summary: 'La limite en 2 vaut 5 et f(2) = 5. Les trois lectures coïncident : la fonction est continue en 2.',
  },
  sign: {
    a: 0, left: () => -1, right: () => 1, leftLimit: -1, rightLimit: 1,
    value: 0, x: [-3, 3], y: [-3, 3],
    formula: 'signe(x) = −1 si x < 0 ; 0 si x = 0 ; 1 si x > 0',
    summary: 'On lit −1 à gauche et +1 à droite. La limite bilatérale en 0 n’existe pas, même si f(0) = 0.',
  },
  floor: {
    a: 2, left: Math.floor, right: Math.floor, leftLimit: 1, rightLimit: 2,
    value: 2, x: [1, 3], y: [-1, 4],
    formula: 'f(x) = ⌊x⌋ : le plus grand entier inférieur ou égal à x',
    summary: 'Entre 1 et 2, f(x) = 1. De 2 à 3 (3 exclu), f(x) = 2. Le point plein indique f(2) = 2, malgré le saut.',
  },
  piecewise: {
    a: 1, left: (x) => 3 * x - 1, right: (x) => 3 - x, leftLimit: 2, rightLimit: 2,
    value: 2, x: [-1, 4], y: [-3, 4],
    formula: 'f(x) = 3x − 1 si x ≤ 1 ; f(x) = 3 − x si x > 1',
    summary: 'Les deux formules donnent la même hauteur limite 2. Celle de gauche donne aussi f(1) = 2 : la fonction est continue en 1.',
  },
  sqrt: {
    a: 0, left: null, right: Math.sqrt, leftLimit: null, rightLimit: 0,
    value: 0, x: [-2, 5], y: [-1, 3],
    formula: 'f(x) = √x, définie pour x ≥ 0',
    summary: 'Il n’y a pas de point du domaine à gauche de 0. La limite à droite vaut 0, comme f(0) : la racine est continue sur son domaine, y compris en 0.',
  },
};

export const factorExamples = {
  course: { a: 2, shift: 3, numerator: 'x² + x − 6', factor: 'x + 3' },
  exercise: { a: 2, shift: 2, numerator: 'x² − 4', factor: 'x + 2' },
  compare: { a: 1, shift: 1, numerator: 'x² − 1', factor: 'x + 1' },
};

export const limitQuestions = [
  ['Il faut que f(2) existe pour que la limite en 2 existe.', false,
    'Le quotient (x² − 4) / (x − 2) tend vers 4. Il manque pourtant le point (2 ; 4).', 'calcul'],
  ['La fonction signe a une limite en 0, puisque signe(0) = 0.', false,
    'Le point plein donne signe(0) = 0. On lit −1 à gauche et +1 à droite : il n’y a pas de limite bilatérale.', 'sign'],
  ['Pour f(x) = (x² + x − 6) / (x − 2) hors de 2 et f(2) = 7, la limite en 2 vaut 5.', true,
    'Les branches restent celles de x + 3. Le point isolé (2 ; 7) modifie seulement la valeur de f(2).', 'relocated'],
  ['Un trou en x = 2 suffit à donner une asymptote verticale.', false,
    'Un trou peut être à hauteur finie. Le quotient (x² − 4) / (x − 2) approche 4, sans diverger.', 'calcul'],
  ['Un saut entre deux limites latérales finies donne une asymptote verticale.', false,
    'Les deux branches de la fonction signe restent à hauteur finie (−1 et 1). Une asymptote verticale demande une limite latérale infinie.', 'sign'],
  ['(x² − 1) / (x − 1) et x + 1 définissent la même fonction sur leurs domaines naturels.', false,
    'Les expressions coïncident pour x ≠ 1. La droite prend la valeur 2 en 1, alors que le quotient est indéfini en 1.', 'compare'],
  ['Une forme ∞/∞ suffit à affirmer que la limite n’existe pas.', false,
    'En divisant le numérateur et le dénominateur de (3x + 2) / (x − 5) par x, on obtient la limite 3 à +∞.', 'three'],
  ['La courbe de (x − 1) / (x² + 2) a une asymptote horizontale y = 0.', true,
    'En divisant par x², on voit que le quotient tend vers 0 aux deux infinis.', 'zero'],
  ['Si f(x) tend vers +∞ à droite, une asymptote oblique est encore possible.', true,
    'Le quotient (x² − x + 2) / (x − 2) vaut x + 1 + 4/(x − 2). L’écart avec y = x + 1 tend vers 0.', 'diagonal'],
  ['Si les deux limites latérales sont finies, égales à f(a), alors f est continue en a.', true,
    'C’est le critère de continuité en un point intérieur du domaine. Par exemple, x + 3 donne bien 5 des deux côtés de 2 et en 2.', 'filled'],
];

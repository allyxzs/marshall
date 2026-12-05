import type { LibraryItem } from './types';

export const LIBRARY: LibraryItem[] = [
  { id: 'quad', category: 'Algebra', title: 'Quadratic roots', note: 'Exact roots of a degree-2 polynomial.', problem: { operation: 'solve', expression: 'x^2 - 5*x + 6' } },
  { id: 'cubic', category: 'Algebra', title: 'Cubic equation', note: 'Three integer roots from a cubic.', problem: { operation: 'solve', expression: 'x^3 - 6*x^2 + 11*x - 6' } },
  { id: 'cubes', category: 'Algebra', title: 'Difference of cubes', note: 'Factor over the integers.', problem: { operation: 'factor', expression: 'x^3 - 8' } },
  { id: 'cancel', category: 'Algebra', title: 'Cancel a common factor', note: 'Simplify a rational expression.', problem: { operation: 'simplify', expression: '(x^2 - 1)/(x - 1)' } },
  { id: 'd-sin2', category: 'Calculus', title: 'Chain rule', note: 'Derivative of a composite function.', problem: { operation: 'derivative', expression: 'sin(x)^2' } },
  { id: 'd-xexp', category: 'Calculus', title: 'Product rule', note: 'Derivative of a product.', problem: { operation: 'derivative', expression: 'x*exp(x)' } },
  { id: 'i-poly', category: 'Calculus', title: 'Power rule', note: 'Antiderivative, verified by differentiation.', problem: { operation: 'integral', expression: 'x^2' } },
  { id: 'i-atan', category: 'Calculus', title: 'Area under 1/(1+x²)', note: 'Definite integral from 0 to 1.', problem: { operation: 'integral', expression: '1/(1 + x^2)', lower: '0', upper: '1' } },
  { id: 'l-sinc', category: 'Limits', title: 'The sinc limit', note: 'Undefined at 0, yet the limit exists.', problem: { operation: 'limit', expression: 'sin(x)/x', point: '0' } },
  { id: 'l-cos', category: 'Limits', title: 'One minus cosine', note: 'A classic second-order limit.', problem: { operation: 'limit', expression: '(1 - cos(x))/x^2', point: '0' } },
  { id: 'l-exp', category: 'Limits', title: 'Derivative of eˣ at 0', note: 'The limit definition of e.', problem: { operation: 'limit', expression: '(exp(x) - 1)/x', point: '0' } },
  { id: 'g-sinc', category: 'Graphs', title: 'sinc(x)', note: 'Oscillation with a removable hole at 0.', problem: { operation: 'plot', expression: 'sin(x)/x' } },
  { id: 'g-gauss', category: 'Graphs', title: 'Gaussian bell', note: 'exp(−x²), smooth and bounded.', problem: { operation: 'plot', expression: 'exp(-x^2)' } },
  { id: 'g-tan', category: 'Graphs', title: 'Tangent', note: 'Vertical asymptotes are drawn as gaps.', problem: { operation: 'plot', expression: 'tan(x)' } },
  { id: 'g-inv', category: 'Graphs', title: 'Reciprocal', note: 'A pole at the origin.', problem: { operation: 'plot', expression: '1/x' } },
];

export const CATEGORIES = ['Algebra', 'Calculus', 'Limits', 'Graphs'] as const;

import type { Mode, Op, Problem } from './types';

export const isMac =
  typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
export const modKey = isMac ? '⌘' : 'Ctrl';

export const OPS: { id: Op; label: string; glyph: string; placeholder: string; hint: string }[] = [
  { id: 'simplify', label: 'Simplify', glyph: 'ƒ', placeholder: '(x^2 - 1)/(x - 1)', hint: 'Reduce an expression to a simpler form' },
  { id: 'factor', label: 'Factor', glyph: '( )', placeholder: 'x^3 - 8', hint: 'Factor a polynomial expression' },
  { id: 'solve', label: 'Solve', glyph: 'x=', placeholder: 'x^2 - 5*x + 6', hint: 'Find the real solutions of expression = 0' },
  { id: 'derivative', label: 'Derivative', glyph: 'd/dx', placeholder: 'sin(x)^2', hint: 'Differentiate with respect to the variable' },
  { id: 'integral', label: 'Integral', glyph: '∫', placeholder: 'x^2', hint: 'Antiderivative, or a definite integral with bounds' },
  { id: 'limit', label: 'Limit', glyph: 'lim', placeholder: 'sin(x)/x', hint: 'Two-sided limit at a point' },
  { id: 'plot', label: 'Plot', glyph: '↗', placeholder: 'sin(x)/x', hint: 'Sample the function on an interval' },
];

export const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: 'simples', label: 'Simple', hint: 'Just the result' },
  { id: 'resumido', label: 'Summary', hint: 'Result with its verification' },
  { id: 'avancado', label: 'Advanced', hint: 'Result with the full resolution details' },
  { id: 'guiado', label: 'Guided', hint: 'Hints first — the answer stays on the server' },
];

export const emptyProblem = (): Problem => ({
  expression: '',
  operation: 'solve',
  variable: 'x',
  point: '0',
  lower: '',
  upper: '',
  mode: 'avancado',
});

export function timeAgo(seconds: number): string {
  const d = Math.max(0, Date.now() / 1000 - seconds);
  if (d < 45) return 'just now';
  if (d < 3600) return `${Math.round(d / 60)} min ago`;
  if (d < 86400) return `${Math.round(d / 3600)} h ago`;
  if (d < 86400 * 7) return `${Math.round(d / 86400)} d ago`;
  return new Date(seconds * 1000).toLocaleDateString();
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

/* Inputs that the API does not store (limit point, bounds, variable) are kept
   locally, keyed by calculation id, so that history items reopen completely. */
type Meta = Pick<Problem, 'point' | 'lower' | 'upper' | 'variable'>;
const META_KEY = 'marshall.meta';

function readMeta(): Record<string, Meta> {
  try {
    return JSON.parse(localStorage.getItem(META_KEY) || '{}');
  } catch {
    return {};
  }
}

export function saveMeta(id: string, p: Problem) {
  try {
    const all = readMeta();
    all[id] = { point: p.point, lower: p.lower, upper: p.upper, variable: p.variable };
    const keys = Object.keys(all);
    if (keys.length > 300) keys.slice(0, keys.length - 300).forEach((k) => delete all[k]);
    localStorage.setItem(META_KEY, JSON.stringify(all));
  } catch {
    /* storage unavailable: history still works, without restored parameters */
  }
}

export function loadMeta(id: string): Meta | undefined {
  return readMeta()[id];
}

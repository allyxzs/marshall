import type { Problem } from './types';

/* A tiny parser for the same grammar the API accepts, used only to render a live
   LaTeX preview while typing. The API remains the single source of truth. */

type Node =
  | { t: 'num'; v: string }
  | { t: 'sym'; v: string }
  | { t: 'neg'; e: Node }
  | { t: 'bin'; op: '+' | '-' | '*' | '/' | '^'; l: Node; r: Node }
  | { t: 'call'; f: string; a: Node };

function tokenize(src: string): string[] {
  const out: string[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }
    const num = /^(\d+\.?\d*|\.\d+)/.exec(src.slice(i));
    if (num) { out.push(num[0]); i += num[0].length; continue; }
    const id = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i));
    if (id) { out.push(id[0]); i += id[0].length; continue; }
    if (src.startsWith('**', i)) { out.push('^'); i += 2; continue; }
    if ('+-*/^(),'.includes(c)) { out.push(c); i++; continue; }
    throw new Error(`Unexpected character "${c}"`);
  }
  return out;
}

function parse(tokens: string[]): Node {
  let p = 0;
  const peek = () => tokens[p];
  const next = () => tokens[p++];

  function expr(): Node {
    let l = term();
    while (peek() === '+' || peek() === '-') {
      const op = next() as '+' | '-';
      l = { t: 'bin', op, l, r: term() };
    }
    return l;
  }
  function term(): Node {
    let l = unary();
    while (peek() === '*' || peek() === '/') {
      const op = next() as '*' | '/';
      l = { t: 'bin', op, l, r: unary() };
    }
    return l;
  }
  function unary(): Node {
    if (peek() === '-') { next(); return { t: 'neg', e: unary() }; }
    if (peek() === '+') { next(); return unary(); }
    return power();
  }
  function power(): Node {
    const base = atom();
    if (peek() === '^') { next(); return { t: 'bin', op: '^', l: base, r: unary() }; }
    return base;
  }
  function atom(): Node {
    const t = next();
    if (t === undefined) throw new Error('Unexpected end of expression');
    if (/^(\d|\.)/.test(t)) return { t: 'num', v: t };
    if (/^[A-Za-z_]/.test(t)) {
      if (peek() === '(') {
        next();
        const a = expr();
        if (peek() === ',') throw new Error('Functions take one argument');
        if (next() !== ')') throw new Error('Missing closing parenthesis');
        return { t: 'call', f: t, a };
      }
      return { t: 'sym', v: t };
    }
    if (t === '(') {
      const e = expr();
      if (next() !== ')') throw new Error('Missing closing parenthesis');
      return e;
    }
    throw new Error(`Unexpected "${t}"`);
  }

  const tree = expr();
  if (p < tokens.length) throw new Error(`Unexpected "${tokens[p]}"`);
  return tree;
}

const paren = (s: string) => `\\left(${s}\\right)`;

function prec(n: Node): number {
  switch (n.t) {
    case 'bin': return n.op === '+' || n.op === '-' ? 1 : n.op === '^' ? 4 : n.op === '/' ? 5 : 2;
    case 'neg': return 1.5;
    case 'call': return 9;
    default: return 10;
  }
}

const wrap = (n: Node, min: number) => (prec(n) < min ? paren(render(n)) : render(n));

function symTex(name: string): string {
  if (name === 'pi') return '\\pi';
  if (name === 'E') return 'e';
  if (name.length === 1) return name;
  return `\\mathrm{${name.replace(/_/g, '\\_')}}`;
}

const FN: Record<string, string> = {
  sin: '\\sin', cos: '\\cos', tan: '\\tan', asin: '\\arcsin', acos: '\\arccos', atan: '\\arctan', log: '\\ln',
};

function render(n: Node): string {
  switch (n.t) {
    case 'num': return n.v;
    case 'sym': return symTex(n.v);
    case 'neg': return `-${wrap(n.e, 2)}`;
    case 'call': {
      const a = render(n.a);
      if (n.f === 'sqrt') return `\\sqrt{${a}}`;
      if (n.f === 'exp') return `e^{${a}}`;
      if (n.f === 'abs') return `\\left|${a}\\right|`;
      if (FN[n.f]) return `${FN[n.f]}${paren(a)}`;
      return `\\mathrm{${n.f}}${paren(a)}`;
    }
    case 'bin': {
      switch (n.op) {
        case '+': return `${render(n.l)} + ${wrap(n.r, 2)}`;
        case '-': return `${render(n.l)} - ${wrap(n.r, 2)}`;
        case '/': return `\\frac{${render(n.l)}}{${render(n.r)}}`;
        case '*': {
          const l = wrap(n.l, 2);
          const r = wrap(n.r, 2);
          return /^\d/.test(r) ? `${l}\\cdot ${r}` : `${l}${/\\[a-zA-Z]+$/.test(l) ? '\\,' : ''}${r}`;
        }
        case '^': {
          if (n.l.t === 'call' && FN[n.l.f] && n.l.f !== 'log') {
            return `${FN[n.l.f]}^{${render(n.r)}}${paren(render(n.l.a))}`;
          }
          return `${wrap(n.l, 10)}^{${render(n.r)}}`;
        }
      }
    }
  }
}

export function toTex(src: string): string | null {
  const s = src.trim();
  if (!s) return null;
  try {
    return render(parse(tokenize(s)));
  } catch {
    return null;
  }
}

export function previewHint(src: string): string {
  if (/\d[A-Za-z(]|\)\s*[A-Za-z0-9(]/.test(src)) return 'Use * for multiplication, e.g. 2*x';
  return 'Keep typing — the preview appears once the expression is complete';
}

export function formulation(p: Problem): string | null {
  const e = toTex(p.expression);
  if (e === null) return null;
  const v = symTex(p.variable || 'x');
  switch (p.operation) {
    case 'derivative': return `\\frac{d}{d${v}}\\left[${e}\\right]`;
    case 'integral': {
      const lo = toTex(p.lower);
      const hi = toTex(p.upper);
      return lo && hi ? `\\int_{${lo}}^{${hi}} ${e}\\,d${v}` : `\\int ${e}\\,d${v}`;
    }
    case 'limit': return `\\lim_{${v}\\to ${toTex(p.point) ?? '?'}} ${e}`;
    case 'solve': return `${e} = 0`;
    case 'factor': return `\\operatorname{factor}\\left(${e}\\right)`;
    case 'plot': return `f(${v}) = ${e}`;
    default: return e;
  }
}

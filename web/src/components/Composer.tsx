import { useMemo } from 'react';
import type { KeyboardEvent, RefObject } from 'react';
import { MathTex } from './MathTex';
import { Icon } from '../icons';
import { formulation, previewHint } from '../tex';
import { MODES, OPS, modKey } from '../util';
import type { Problem } from '../types';

const KEYS: { label: string; title: string; text: string; wrap?: boolean }[] = [
  { label: 'xⁿ', title: 'Power', text: '^' },
  { label: '√', title: 'Square root', text: 'sqrt(', wrap: true },
  { label: 'π', title: 'Pi', text: 'pi' },
  { label: 'e', title: "Euler's number", text: 'E' },
  { label: 'sin', title: 'Sine', text: 'sin(', wrap: true },
  { label: 'cos', title: 'Cosine', text: 'cos(', wrap: true },
  { label: 'tan', title: 'Tangent', text: 'tan(', wrap: true },
  { label: 'ln', title: 'Natural logarithm', text: 'log(', wrap: true },
  { label: 'eˣ', title: 'Exponential', text: 'exp(', wrap: true },
  { label: '|x|', title: 'Absolute value', text: 'abs(', wrap: true },
  { label: '( )', title: 'Parentheses', text: '(', wrap: true },
  { label: '÷', title: 'Divide', text: '/' },
  { label: '×', title: 'Multiply', text: '*' },
];

export function Composer({
  problem,
  onChange,
  onSubmit,
  onClear,
  busy,
  inputRef,
  compact = false,
}: {
  problem: Problem;
  onChange: (patch: Partial<Problem>) => void;
  onSubmit: () => void;
  onClear: () => void;
  busy: boolean;
  inputRef: RefObject<HTMLInputElement>;
  compact?: boolean;
}) {
  const op = OPS.find((o) => o.id === problem.operation)!;
  const tex = useMemo(() => formulation(problem), [problem]);
  const hasText = problem.expression.trim().length > 0;
  const halfBounds = problem.operation === 'integral' && !!problem.lower.trim() !== !!problem.upper.trim();

  function insert(text: string, wrap?: boolean) {
    const el = inputRef.current;
    const v = problem.expression;
    const s = el?.selectionStart ?? v.length;
    const e = el?.selectionEnd ?? v.length;
    const selected = v.slice(s, e);
    const closing = wrap ? ')' : '';
    const next = v.slice(0, s) + text + selected + closing + v.slice(e);
    const caret = wrap && !selected ? s + text.length : s + text.length + selected.length + closing.length;
    onChange({ expression: next });
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(caret, caret);
    });
  }

  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') { e.preventDefault(); onSubmit(); }
  }

  return (
    <section className={`card composer ${compact ? 'compact' : ''}`} aria-label="Problem editor">
      <div className="composer-top">
        <div className="ops" role="radiogroup" aria-label="Operation">
          {OPS.map((o) => (
            <button
              key={o.id}
              role="radio"
              aria-checked={problem.operation === o.id}
              className={`op ${problem.operation === o.id ? 'on' : ''}`}
              title={o.hint}
              onClick={() => onChange({ operation: o.id })}
            >
              <i>{o.glyph}</i>
              <span>{o.label}</span>
            </button>
          ))}
          <button className="op" disabled title="Differential equations run through the Python CLI for now">
            <i>y′</i>
            <span>ODE</span>
            <em>CLI</em>
          </button>
        </div>
      </div>

      <div className="composer-field">
        <label htmlFor="expr" className="field-label">Expression</label>
        <input
          id="expr"
          ref={inputRef}
          className="expr-input mono"
          value={problem.expression}
          placeholder={op.placeholder}
          onChange={(e) => onChange({ expression: e.target.value })}
          onKeyDown={onKey}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="off"
          maxLength={300}
          aria-describedby="expr-preview"
        />
        <div className="keypad" role="toolbar" aria-label="Math symbols">
          <button className="key" title="Variable" onClick={() => insert(problem.variable || 'x')}>
            <i>{problem.variable || 'x'}</i>
          </button>
          {KEYS.map((k) => (
            <button key={k.label} className="key" title={k.title} aria-label={k.title} onClick={() => insert(k.text, k.wrap)}>
              {k.label}
            </button>
          ))}
        </div>
      </div>

      <div className="preview" id="expr-preview" aria-live="polite">
        <span className="field-label">Preview</span>
        {tex ? (
          <MathTex value={tex} display className="preview-math" />
        ) : (
          <span className="preview-empty">{hasText ? previewHint(problem.expression) : 'Your expression is typeset here as you type'}</span>
        )}
      </div>

      <div className="params">
        <label className="param">
          <span>Variable</span>
          <input
            className="mono short"
            value={problem.variable}
            maxLength={8}
            onChange={(e) => onChange({ variable: e.target.value.replace(/[^A-Za-z0-9_]/g, '') })}
            aria-label="Variable"
          />
        </label>
        {problem.operation === 'limit' && (
          <label className="param">
            <span>as {problem.variable || 'x'} →</span>
            <input className="mono" value={problem.point} onChange={(e) => onChange({ point: e.target.value })} aria-label="Limit point" onKeyDown={(e) => e.key === 'Enter' && onSubmit()} />
          </label>
        )}
        {problem.operation === 'integral' && (
          <>
            <label className="param">
              <span>from</span>
              <input className="mono" value={problem.lower} placeholder="e.g. 0" onChange={(e) => onChange({ lower: e.target.value })} aria-label="Lower bound" />
            </label>
            <label className="param">
              <span>to</span>
              <input className="mono" value={problem.upper} placeholder="e.g. pi" onChange={(e) => onChange({ upper: e.target.value })} aria-label="Upper bound" />
            </label>
            <span className={`param-hint ${halfBounds ? 'warn' : ''}`}>
              {halfBounds ? 'Fill both bounds for a definite integral' : 'Leave empty for an antiderivative'}
            </span>
          </>
        )}
      </div>

      <div className="composer-bottom">
        <div className="modes" role="radiogroup" aria-label="Explanation mode">
          {MODES.map((m) => (
            <button
              key={m.id}
              role="radio"
              aria-checked={problem.mode === m.id}
              className={`mode ${problem.mode === m.id ? 'on' : ''}`}
              title={m.hint}
              onClick={() => onChange({ mode: m.id })}
            >
              {m.label}
            </button>
          ))}
        </div>
        <span className="spacer" />
        {hasText && (
          <button className="btn ghost" onClick={onClear}>
            Clear
          </button>
        )}
        <button className="btn primary" disabled={busy || !hasText} onClick={onSubmit}>
          {busy ? <span className="spinner" /> : <Icon name="arrowRight" size={15} />}
          <span>{busy ? 'Computing' : 'Calculate'}</span>
          <kbd>{modKey} ↵</kbd>
        </button>
      </div>
    </section>
  );
}

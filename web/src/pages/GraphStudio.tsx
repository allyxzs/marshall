import { useState } from 'react';
import { Graph } from '../components/Graph';
import { MathTex } from '../components/MathTex';
import { Icon } from '../icons';
import { toTex } from '../tex';
import type { Problem } from '../types';

const PRESETS = ['sin(x)/x', 'x^3 - 3*x', 'exp(-x^2)', 'tan(x)', '1/x', 'sqrt(x)', 'abs(x) - 2'];

export function GraphStudio({ problem, onChange }: { problem: Problem; onChange: (p: Partial<Problem>) => void }) {
  const [draft, setDraft] = useState(problem.expression || 'sin(x)/x');
  const [applied, setApplied] = useState(problem.expression || 'sin(x)/x');
  const tex = toTex(applied);

  const apply = (e: string) => {
    setDraft(e);
    setApplied(e);
    onChange({ expression: e });
  };

  return (
    <div className="page graph-page">
      <header className="page-head">
        <div>
          <span className="eyebrow">Graph Studio</span>
          <h2>Visualize a function</h2>
          <p className="muted">Sampled with the same SymPy engine as the calculator. Undefined points are left as gaps, never interpolated.</p>
        </div>
      </header>

      <section className="card graph-input">
        <label className="field-label" htmlFor="gexpr">f({problem.variable || 'x'}) =</label>
        <div className="graph-input-row">
          <input
            id="gexpr"
            className="expr-input mono"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && apply(draft.trim())}
            spellCheck={false}
            autoComplete="off"
            placeholder="sin(x)/x"
          />
          <button className="btn primary" disabled={!draft.trim()} onClick={() => apply(draft.trim())}>
            <Icon name="graph" size={15} /> Plot
          </button>
        </div>
        <div className="chip-row">
          {PRESETS.map((p) => (
            <button key={p} className={`chip-btn mono ${p === applied ? 'on' : ''}`} onClick={() => apply(p)}>{p}</button>
          ))}
        </div>
      </section>

      <section className="card plot-card">
        <header className="card-head">
          <div className="formula-line">{tex && <MathTex value={`f(${problem.variable || 'x'}) = ${tex}`} />}</div>
        </header>
        <Graph expression={applied} variable={problem.variable} height={440} />
      </section>
    </div>
  );
}

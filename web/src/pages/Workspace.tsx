import type { RefObject } from 'react';
import { Composer } from '../components/Composer';
import { Guided, Result } from '../components/Result';
import { Icon } from '../icons';
import type { Op, Problem, Run } from '../types';

const TILES: { op: Op; glyph: string; title: string; sub: string; problem: Partial<Problem> & { expression: string } }[] = [
  { op: 'solve', glyph: 'x²', title: 'Solve an equation', sub: 'Exact real roots', problem: { expression: 'x^2 - 5*x + 6' } },
  { op: 'derivative', glyph: 'd/dx', title: 'Differentiate', sub: 'Symbolic derivative', problem: { expression: 'sin(x)^2' } },
  { op: 'integral', glyph: '∫', title: 'Integrate', sub: 'Antiderivative, verified', problem: { expression: 'x^2' } },
  { op: 'limit', glyph: 'lim', title: 'Evaluate a limit', sub: 'Domain-aware analysis', problem: { expression: 'sin(x)/x', point: '0' } },
  { op: 'factor', glyph: '(·)(·)', title: 'Factor', sub: 'Polynomial factors', problem: { expression: 'x^3 - 8' } },
  { op: 'plot', glyph: '↗', title: 'Visualize', sub: 'Interactive graph', problem: { expression: 'sin(x)/x' } },
];

export function Workspace({
  problem,
  onChange,
  onSubmit,
  onClear,
  busy,
  error,
  run,
  inputRef,
  hint,
  setHint,
  onReveal,
  starred,
  onCopy,
  onStar,
  onPlot,
  onExample,
  online,
}: {
  problem: Problem;
  onChange: (patch: Partial<Problem>) => void;
  onSubmit: () => void;
  onClear: () => void;
  busy: boolean;
  error: string;
  run: Run | null;
  inputRef: RefObject<HTMLInputElement>;
  hint: number;
  setHint: (n: number) => void;
  onReveal: () => void;
  starred: boolean;
  onCopy: (t: string, l: string) => void;
  onStar: () => void;
  onPlot: () => void;
  onExample: (p: Partial<Problem> & { expression: string; operation: Op }) => void;
  online: boolean | null;
}) {
  const fresh = !run && !error && !busy;
  return (
    <div className="page workspace">
      {fresh && (
        <header className="hero">
          <span className="eyebrow">A local mathematical environment</span>
          <h1>
            Mathematics,
            <br />
            <em>with precision.</em>
          </h1>
          <p>Explore a problem. Inspect every assumption. Keep the mathematics in view.</p>
        </header>
      )}

      {online === false && (
        <div className="callout bad" role="alert">
          <Icon name="alert" />
          <div>
            <b>The local engine is offline</b>
            <p>Start the API on port 8000 and reload. The interface keeps your input in the meantime.</p>
          </div>
        </div>
      )}

      <Composer problem={problem} onChange={onChange} onSubmit={onSubmit} onClear={onClear} busy={busy} inputRef={inputRef} compact={!fresh} />

      {error && (
        <div className="callout bad" role="alert">
          <Icon name="alert" />
          <div>
            <b>This input could not be calculated</b>
            <p>
              {error}
              {/Unknown symbol/i.test(error) && ' Change the Variable field if your expression uses another letter.'}
            </p>
          </div>
        </div>
      )}

      {busy && !run && <div className="card skeleton" aria-hidden="true"><span /><span /><span /></div>}

      {run && run.result.mode === 'guiado' && (
        <Guided run={run} hint={hint} setHint={setHint} onReveal={onReveal} busy={busy} />
      )}
      {run && run.result.mode !== 'guiado' && (
        <Result run={run} starred={starred} onCopy={onCopy} onStar={onStar} onPlot={onPlot} />
      )}

      {fresh && (
        <section className="tiles" aria-label="Quick start">
          {TILES.map((t) => (
            <button key={t.title} className="tile" onClick={() => onExample({ ...t.problem, operation: t.op })}>
              <span className="tile-glyph mono">{t.glyph}</span>
              <span>
                <b>{t.title}</b>
                <small>{t.sub}</small>
              </span>
              <Icon name="chevronRight" size={15} />
            </button>
          ))}
        </section>
      )}
    </div>
  );
}

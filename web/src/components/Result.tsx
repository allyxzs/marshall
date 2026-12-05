import { MathTex } from './MathTex';
import { Graph } from './Graph';
import { Icon } from '../icons';
import { formulation, toTex } from '../tex';
import type { Run, VerificationStatus } from '../types';
import { OPS } from '../util';

const STATUS: Record<VerificationStatus, { label: string; tone: string }> = {
  verified: { label: 'Verified', tone: 'good' },
  partially_verified: { label: 'Partially verified', tone: 'warn' },
  verification_failed: { label: 'Verification failed', tone: 'bad' },
  inconclusive: { label: 'Not independently verified', tone: 'neutral' },
  not_verified: { label: 'Answer withheld', tone: 'neutral' },
};

export function VerifyPill({ status }: { status: VerificationStatus }) {
  const s = STATUS[status] ?? STATUS.inconclusive;
  return (
    <span className={`pill ${s.tone}`}>
      <Icon name={status === 'verified' ? 'shield' : status === 'verification_failed' ? 'alert' : 'info'} size={13} />
      {s.label}
    </span>
  );
}

function solutionTex(latex: string, raw: string | null): string {
  if (raw === '[]') return '\\varnothing';
  return latex.replace(/^\\left\[/, '\\left\\{').replace(/\\right\]$/, '\\right\\}');
}

export function Result({
  run,
  starred,
  onCopy,
  onStar,
  onPlot,
}: {
  run: Run;
  starred: boolean;
  onCopy: (text: string, label: string) => void;
  onStar: () => void;
  onPlot: () => void;
}) {
  const { result, problem, ms } = run;
  const op = OPS.find((o) => o.id === result.operation);
  const isPlot = result.operation === 'plot';
  const formula = formulation(problem);
  const noRoots = problem.operation === 'solve' && result.result === '[]';
  const resultTex =
    result.latex === null ? '' : problem.operation === 'solve' ? solutionTex(result.latex, result.result) : result.latex;
  const mode = problem.mode;

  return (
    <div className="result-stack">
      {isPlot ? (
        <section className="card plot-card">
          <header className="card-head">
            <div>
              <span className="eyebrow">Plot</span>
              <div className="formula-line">{formula && <MathTex value={formula} />}</div>
            </div>
          </header>
          <Graph expression={problem.expression} variable={problem.variable} height={360} />
        </section>
      ) : (
        <section className="card result-card">
          <header className="card-head">
            <div className="chips">
              <span className="chip accent">{op?.label ?? result.operation}</span>
              <span className="chip">{mode === 'simples' ? 'Simple' : mode === 'resumido' ? 'Summary' : 'Advanced'}</span>
              <span className="chip mono">{ms} ms</span>
            </div>
            <div className="card-actions">
              <button className="icon-btn" aria-label="Copy LaTeX" title="Copy LaTeX" onClick={() => onCopy(result.latex ?? '', 'LaTeX copied')}>
                <Icon name="copy" />
              </button>
              <button className="icon-btn" aria-label="Copy plain text" title="Copy as text" onClick={() => onCopy(result.result ?? '', 'Result copied')}>
                <span className="mono tiny">txt</span>
              </button>
              <button className={`icon-btn ${starred ? 'starred' : ''}`} aria-label={starred ? 'Remove from favorites' : 'Add to favorites'} aria-pressed={starred} title="Favorite" onClick={onStar}>
                <Icon name="star" fill={starred} />
              </button>
            </div>
          </header>

          {formula && problem.operation === 'solve' && (
            <div className="formula-line muted">
              <MathTex value={formula} />
            </div>
          )}
          <div className="answer">
            {noRoots ? (
              <p className="answer-text">No real solutions</p>
            ) : (
              <MathTex
                value={
                  problem.operation === 'solve' || !formula
                    ? `${problem.operation === 'solve' ? `${problem.variable || 'x'} \\in ` : ''}${resultTex}`
                    : `${formula} = ${resultTex}`
                }
                display
              />
            )}
          </div>

          <footer className="card-foot">
            <VerifyPill status={result.verification.status} />
            {mode !== 'simples' && result.verification.detail && <span className="muted small">{result.verification.detail}</span>}
          </footer>
        </section>
      )}

      {result.alerts.map((a, i) => (
        <div className="callout warn" key={i} role="note">
          <Icon name="alert" />
          <div>
            <b>Domain note</b>
            <p>{a}</p>
          </div>
        </div>
      ))}

      {mode === 'avancado' && !isPlot && (
        <section className="card steps-card">
          <header className="card-head">
            <h3>Resolution details</h3>
          </header>
          <ol className="steps">
            <li>
              <span className="step-n">1</span>
              <div>
                <b>Formulation</b>
                <div className="step-math">{formula ? <MathTex value={formula} /> : <code>{problem.expression}</code>}</div>
                {result.normalized && toTex(problem.expression) !== result.normalized && (
                  <p className="muted small">
                    Normalized by the engine: <MathTex value={result.normalized} />
                  </p>
                )}
              </div>
            </li>
            <li>
              <span className="step-n">2</span>
              <div>
                <b>Assumptions</b>
                <p>
                  <code>{problem.variable || 'x'}</code> is treated as a real-valued symbol. Only the listed constants and single-argument functions are available.
                </p>
              </div>
            </li>
            {result.steps.map((s, i) => (
              <li key={i}>
                <span className="step-n">{i + 3}</span>
                <div>
                  <b>Method</b>
                  <p>{s}</p>
                </div>
              </li>
            ))}
            <li>
              <span className="step-n">{result.steps.length + 3}</span>
              <div>
                <b>Verification</b>
                <p>{result.verification.detail ?? 'No verification detail was returned.'}</p>
              </div>
            </li>
          </ol>
        </section>
      )}

      {!isPlot && (
        <div className="result-links">
          <button className="btn soft" onClick={onPlot}>
            <Icon name="graph" size={15} /> Plot this expression
          </button>
        </div>
      )}
    </div>
  );
}

export function Guided({
  run,
  hint,
  setHint,
  onReveal,
  busy,
}: {
  run: Run;
  hint: number;
  setHint: (n: number) => void;
  onReveal: () => void;
  busy: boolean;
}) {
  const steps = run.result.steps;
  const formula = formulation(run.problem);
  return (
    <section className="card guided-card">
      <header className="card-head">
        <div className="chips">
          <span className="chip accent">Guided practice</span>
          <span className="chip"><Icon name="lock" size={12} /> Answer withheld</span>
        </div>
      </header>
      {formula && <div className="formula-line"><MathTex value={formula} display /></div>}
      <p className="guided-lead">Work through it yourself first. The server did not send the final result.</p>
      <ol className="hints">
        {steps.slice(0, hint + 1).map((s, i) => (
          <li key={i}>
            <span className="step-n"><Icon name="bulb" size={13} /></span>
            <div>
              <b>Hint {i + 1}</b>
              <p>{s}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="guided-actions">
        <button className="btn soft" disabled={hint >= steps.length - 1} onClick={() => setHint(Math.min(hint + 1, steps.length - 1))}>
          Next hint
        </button>
        <span className="spacer" />
        <button className="btn primary" disabled={busy} onClick={onReveal}>
          <Icon name="eye" size={15} /> Reveal solution
        </button>
      </div>
    </section>
  );
}

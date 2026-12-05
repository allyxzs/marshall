import { MathTex } from './MathTex';
import { Icon } from '../icons';
import { VerifyPill } from './Result';
import { formulation } from '../tex';
import { MODES, OPS, modKey } from '../util';
import type { Problem, Run } from '../types';

export function Inspector({ problem, run, onClose }: { problem: Problem; run: Run | null; onClose: () => void }) {
  const f = formulation(problem);
  const op = OPS.find((o) => o.id === problem.operation);
  const mode = MODES.find((m) => m.id === problem.mode);
  return (
    <aside className="inspector" aria-label="Inspector">
      <header>
        <span className="eyebrow">Inspector</span>
        <button className="icon-btn" onClick={onClose} aria-label="Close inspector"><Icon name="x" /></button>
      </header>

      <section>
        <span className="eyebrow">Problem</span>
        <div className="insp-math">{f ? <MathTex value={f} display /> : <span className="muted small">Nothing to typeset yet</span>}</div>
      </section>

      <section>
        <span className="eyebrow">Setup</span>
        <dl>
          <div><dt>Operation</dt><dd>{op?.label}</dd></div>
          <div><dt>Variable</dt><dd className="mono">{problem.variable || 'x'}</dd></div>
          <div><dt>Domain</dt><dd>Real-valued</dd></div>
          <div><dt>Mode</dt><dd>{mode?.label}</dd></div>
        </dl>
      </section>

      <section>
        <span className="eyebrow">Last result</span>
        {run ? (
          <div className="insp-result">
            <VerifyPill status={run.result.verification.status} />
            <p className="muted small">{run.result.verification.detail ?? 'No verification detail.'}</p>
            <dl>
              <div><dt>Computed in</dt><dd className="mono">{run.ms} ms</dd></div>
              <div><dt>Alerts</dt><dd>{run.result.alerts.length}</dd></div>
            </dl>
          </div>
        ) : (
          <p className="muted small">A verification summary appears after a calculation.</p>
        )}
      </section>

      <section>
        <span className="eyebrow">Shortcuts</span>
        <ul className="shortcuts">
          <li><span>Command palette</span><kbd>{modKey} K</kbd></li>
          <li><span>Calculate</span><kbd>{modKey} ↵</kbd></li>
          <li><span>Toggle sidebar</span><kbd>{modKey} B</kbd></li>
          <li><span>Close dialogs</span><kbd>Esc</kbd></li>
        </ul>
      </section>

      <footer><Icon name="cpu" size={14} /> SymPy · runs on your device</footer>
    </aside>
  );
}

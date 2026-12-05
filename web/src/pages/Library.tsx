import { useMemo, useState } from 'react';
import { MathTex } from '../components/MathTex';
import { Icon } from '../icons';
import { CATEGORIES, LIBRARY } from '../library';
import { formulation } from '../tex';
import { emptyProblem } from '../util';
import type { LibraryItem } from '../types';

export function Library({ onOpen }: { onOpen: (p: LibraryItem['problem']) => void }) {
  const [cat, setCat] = useState<string>('All');
  const [q, setQ] = useState('');
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return LIBRARY.filter((i) => (cat === 'All' || i.category === cat) && (!t || (i.title + i.note + i.problem.expression).toLowerCase().includes(t)));
  }, [cat, q]);

  return (
    <div className="page library-page">
      <header className="page-head">
        <div>
          <span className="eyebrow">Formula library</span>
          <h2>Start from a known problem</h2>
          <p className="muted">Curated examples that exercise the engine. Open one to run it, then edit it as your own.</p>
        </div>
        <label className="search-box">
          <Icon name="search" size={15} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the library" aria-label="Search library" />
        </label>
      </header>

      <div className="chip-row">
        {['All', ...CATEGORIES].map((c) => (
          <button key={c} className={`chip-btn ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>

      <div className="lib-grid">
        {list.map((i) => {
          const tex = formulation({ ...emptyProblem(), ...i.problem });
          return (
            <button key={i.id} className="lib-card" onClick={() => onOpen(i.problem)}>
              <span className="chip">{i.category}</span>
              <div className="lib-math">{tex && <MathTex value={tex} />}</div>
              <b>{i.title}</b>
              <small>{i.note}</small>
              <span className="lib-open">Open <Icon name="arrowRight" size={13} /></span>
            </button>
          );
        })}
        {list.length === 0 && <p className="muted">No formulas match your search.</p>}
      </div>
    </div>
  );
}

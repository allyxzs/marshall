import { useEffect, useState } from 'react';
import { MathTex } from '../components/MathTex';
import { Icon } from '../icons';
import { toTex } from '../tex';
import { OPS, timeAgo } from '../util';
import type { HistoryItem } from '../types';
import { api } from '../api';

export function History({
  title,
  favoritesOnly,
  items,
  onOpen,
  onStar,
  onDelete,
  onBrowse,
}: {
  title: string;
  favoritesOnly: boolean;
  items: HistoryItem[];
  onOpen: (h: HistoryItem) => void;
  onStar: (h: HistoryItem) => void;
  onDelete: (h: HistoryItem) => void;
  onBrowse: () => void;
}) {
  const [q, setQ] = useState('');
  const [found, setFound] = useState<HistoryItem[] | null>(null);

  useEffect(() => {
    if (!q.trim()) { setFound(null); return; }
    const t = setTimeout(() => api.history(q.trim()).then(setFound).catch(() => setFound([])), 160);
    return () => clearTimeout(t);
  }, [q, items]);

  const base = found ?? items;
  const list = favoritesOnly ? base.filter((h) => h.favorite) : base;

  return (
    <div className="page history-page">
      <header className="page-head">
        <div>
          <span className="eyebrow">{favoritesOnly ? 'Saved' : 'Local archive'}</span>
          <h2>{title}</h2>
          <p className="muted">Stored in a SQLite file on this machine. Nothing leaves your device.</p>
        </div>
        <label className="search-box">
          <Icon name="search" size={15} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search expressions" aria-label="Search history" />
        </label>
      </header>

      {list.length === 0 ? (
        <div className="empty card">
          <Icon name={favoritesOnly ? 'star' : 'history'} size={26} />
          <h3>{q ? 'No matches' : favoritesOnly ? 'No favorites yet' : 'No calculations yet'}</h3>
          <p className="muted">{q ? 'Try a different search term.' : favoritesOnly ? 'Star a result to keep it within reach.' : 'Run your first calculation and it will be stored here.'}</p>
          {!q && <button className="btn soft" onClick={onBrowse}>Open the workspace</button>}
        </div>
      ) : (
        <ul className="hist-list">
          {list.map((h) => {
            const e = toTex(h.expression);
            return (
              <li key={h.id} className="hist-item">
                <button className="hist-main" onClick={() => onOpen(h)}>
                  <div className="hist-top">
                    <span className="chip accent">{OPS.find((o) => o.id === h.operation)?.label ?? h.operation}</span>
                    <span className="muted small">{timeAgo(h.created)}</span>
                  </div>
                  <div className="hist-expr mono">{h.expression}</div>
                  {h.result && (
                    <div className="hist-result">
                      {e && <span className="muted small hist-arrow">→</span>}
                      <MathTex value={h.result} />
                    </div>
                  )}
                </button>
                <div className="hist-actions">
                  <button className={`icon-btn ${h.favorite ? 'starred' : ''}`} aria-label={h.favorite ? 'Remove favorite' : 'Favorite'} aria-pressed={!!h.favorite} onClick={() => onStar(h)}>
                    <Icon name="star" fill={!!h.favorite} />
                  </button>
                  <button className="icon-btn" aria-label="Delete calculation" onClick={() => onDelete(h)}>
                    <Icon name="trash" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

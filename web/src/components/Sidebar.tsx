import type { CSSProperties } from 'react';
import logo from '../assets/logo.png';
import mark from '../assets/mark.png';
import { Icon } from '../icons';
import type { IconName } from '../icons';
import { OPS, modKey } from '../util';
import type { HistoryItem, Page } from '../types';

const NAV: { id: Page; label: string; icon: IconName }[] = [
  { id: 'workspace', label: 'Workspace', icon: 'workspace' },
  { id: 'graph', label: 'Graph Studio', icon: 'graph' },
  { id: 'library', label: 'Formula library', icon: 'book' },
  { id: 'history', label: 'History', icon: 'history' },
  { id: 'favorites', label: 'Favorites', icon: 'star' },
];

export function Sidebar({
  page,
  go,
  collapsed,
  setCollapsed,
  mobileOpen,
  closeMobile,
  history,
  online,
  version,
  onNew,
  onOpenItem,
}: {
  page: Page;
  go: (p: Page) => void;
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  mobileOpen: boolean;
  closeMobile: () => void;
  history: HistoryItem[];
  online: boolean | null;
  version: string;
  onNew: () => void;
  onOpenItem: (h: HistoryItem) => void;
}) {
  const favs = history.filter((h) => h.favorite).length;
  return (
    <>
      {mobileOpen && <div className="scrim" onClick={closeMobile} />}
      <aside className={`sidebar ${collapsed ? 'slim' : ''} ${mobileOpen ? 'open' : ''}`} aria-label="Primary">
        <div className="brand">
          <button className="brand-btn" onClick={() => go('workspace')} aria-label="MARSHALL — Workspace">
            <span className="logo-mask wide" style={{ '--logo': `url(${logo})` } as CSSProperties} />
            <span className="logo-mask mark" style={{ '--logo': `url(${mark})` } as CSSProperties} />
          </button>
          <button className="icon-btn collapse-btn" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={`${collapsed ? 'Expand' : 'Collapse'} (${modKey} B)`}>
            <Icon name={collapsed ? 'chevronRight' : 'chevronLeft'} />
          </button>
          <button className="icon-btn close-mobile" onClick={closeMobile} aria-label="Close menu"><Icon name="x" /></button>
        </div>

        <button className="new-btn" onClick={onNew} title="New calculation">
          <Icon name="plus" size={16} />
          <span className="label">New calculation</span>
        </button>

        <nav aria-label="Sections">
          <span className="nav-label label">Mathematics</span>
          {NAV.map((n) => (
            <button key={n.id} className={`nav-item ${page === n.id ? 'active' : ''}`} onClick={() => go(n.id)} aria-current={page === n.id ? 'page' : undefined} title={n.label}>
              <Icon name={n.icon} size={17} />
              <span className="label">{n.label}</span>
              {n.id === 'history' && history.length > 0 && <small className="count label">{history.length}</small>}
              {n.id === 'favorites' && favs > 0 && <small className="count label">{favs}</small>}
            </button>
          ))}
        </nav>

        <div className="recent label">
          <span className="nav-label">Recent</span>
          {history.length === 0 && <p className="muted small recent-empty">Nothing yet. Your calculations appear here.</p>}
          {history.slice(0, 5).map((h) => (
            <button key={h.id} className="recent-item" onClick={() => onOpenItem(h)} title={h.expression}>
              <span className="mono">{h.expression}</span>
              <small>{OPS.find((o) => o.id === h.operation)?.label ?? h.operation}</small>
            </button>
          ))}
        </div>

        <div className="sidebar-foot">
          <button className={`nav-item ${page === 'settings' ? 'active' : ''}`} onClick={() => go('settings')} title="Settings">
            <Icon name="settings" size={17} />
            <span className="label">Settings</span>
          </button>
          <div className="engine" title={online ? 'The local SymPy engine is reachable' : 'The local API is not reachable'}>
            <span className={`dot ${online === null ? '' : online ? 'on' : 'off'}`} />
            <span className="label">{online === null ? 'Connecting…' : online ? `Local engine${version ? ` · v${version}` : ''}` : 'Engine offline'}</span>
          </div>
        </div>
      </aside>
    </>
  );
}

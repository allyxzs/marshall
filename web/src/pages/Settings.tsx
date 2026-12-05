import { Icon } from '../icons';
import type { IconName } from '../icons';
import type { Prefs } from '../types';

const THEMES: { id: string; label: string; icon: IconName; sub: string }[] = [
  { id: 'Marshall Dark', label: 'Marshall Dark', icon: 'moon', sub: 'The default identity' },
  { id: 'Light', label: 'Light', icon: 'sun', sub: 'For bright rooms' },
  { id: 'System', label: 'System', icon: 'monitor', sub: 'Follow the OS' },
];

export function Settings({ prefs, set, version, online }: { prefs: Prefs; set: (p: Partial<Prefs>) => void; version: string; online: boolean | null }) {
  return (
    <div className="page settings-page">
      <header className="page-head">
        <div>
          <span className="eyebrow">Settings</span>
          <h2>Make the workspace yours</h2>
          <p className="muted">Preferences are saved to the local database and restored on the next start.</p>
        </div>
      </header>

      <section className="card setting">
        <div className="setting-head"><h3>Theme</h3><p className="muted small">Both themes share one visual system.</p></div>
        <div className="theme-grid" role="radiogroup" aria-label="Theme">
          {THEMES.map((t) => (
            <button key={t.id} role="radio" aria-checked={prefs.theme === t.id} className={`theme-card ${prefs.theme === t.id ? 'on' : ''}`} onClick={() => set({ theme: t.id })}>
              <span className={`swatch ${t.id === 'Light' ? 'light' : t.id === 'System' ? 'split' : 'dark'}`} />
              <span><b><Icon name={t.icon} size={14} /> {t.label}</b><small>{t.sub}</small></span>
            </button>
          ))}
        </div>
      </section>

      <section className="card setting">
        <div className="setting-head"><h3>Reading comfort</h3><p className="muted small">Scale text and mathematics independently.</p></div>
        <div className="setting-rows">
          <label className="row">
            <span>Interface text<small>{prefs.font_size}px</small></span>
            <input type="range" min={14} max={18} step={1} value={prefs.font_size} onChange={(e) => set({ font_size: Number(e.target.value) })} />
          </label>
          <label className="row">
            <span>Mathematics size<small>{prefs.math_size}px</small></span>
            <input type="range" min={18} max={34} step={1} value={prefs.math_size} onChange={(e) => set({ math_size: Number(e.target.value) })} />
          </label>
          <div className="row">
            <span>Density<small>Spacing between elements</small></span>
            <div className="seg" role="radiogroup" aria-label="Density">
              {['comfortable', 'compact'].map((d) => (
                <button key={d} role="radio" aria-checked={prefs.density === d} className={prefs.density === d ? 'on' : ''} onClick={() => set({ density: d })}>{d[0].toUpperCase() + d.slice(1)}</button>
              ))}
            </div>
          </div>
          <div className="row">
            <span>Animations<small>Subtle transitions between views</small></span>
            <button role="switch" aria-checked={prefs.animations} className={`switch ${prefs.animations ? 'on' : ''}`} onClick={() => set({ animations: !prefs.animations })} aria-label="Animations"><i /></button>
          </div>
        </div>
      </section>

      <section className="card setting">
        <div className="setting-head"><h3>About this installation</h3></div>
        <dl className="about">
          <div><dt>Engine</dt><dd>{online ? `SymPy · API v${version}` : 'Offline'}</dd></div>
          <div><dt>Storage</dt><dd>Local SQLite database</dd></div>
          <div><dt>Language</dt><dd>English <span className="chip">Portuguese UI planned</span></dd></div>
          <div><dt>Scope</dt><dd>Single-user, trusted machine</dd></div>
        </dl>
      </section>
    </div>
  );
}

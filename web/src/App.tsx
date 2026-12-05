import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api, ApiError } from './api';
import { CommandPalette } from './components/CommandPalette';
import type { Command } from './components/CommandPalette';
import { Inspector } from './components/Inspector';
import { Sidebar } from './components/Sidebar';
import { Icon } from './icons';
import { GraphStudio } from './pages/GraphStudio';
import { History } from './pages/History';
import { Library } from './pages/Library';
import { Settings } from './pages/Settings';
import { Workspace } from './pages/Workspace';
import type { HistoryItem, Op, Page, Prefs, Problem, Run } from './types';
import { OPS, copyText, emptyProblem, loadMeta, modKey, saveMeta } from './util';

const PAGES: Page[] = ['workspace', 'graph', 'history', 'favorites', 'library', 'settings'];
const TITLES: Record<Page, string> = {
  workspace: 'Workspace',
  graph: 'Graph Studio',
  history: 'History',
  favorites: 'Favorites',
  library: 'Formula library',
  settings: 'Settings',
};
const DEFAULT_PREFS: Prefs = { theme: 'Marshall Dark', density: 'comfortable', font_size: 16, math_size: 24, animations: true, language: 'en' };

function readPage(): Page {
  const h = window.location.hash.replace(/^#\/?/, '') as Page;
  return PAGES.includes(h) ? h : 'workspace';
}

function readPrefs(): Prefs {
  try {
    return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem('marshall.prefs') || '{}') };
  } catch {
    return DEFAULT_PREFS;
  }
}

function readFlag(key: string, fallback: boolean): boolean {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : v === '1';
  } catch {
    return fallback;
  }
}

export default function App() {
  const [page, setPageState] = useState<Page>(readPage);
  const [problem, setProblem] = useState<Problem>(emptyProblem);
  const [run, setRun] = useState<Run | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [hint, setHint] = useState(0);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [online, setOnline] = useState<boolean | null>(null);
  const [version, setVersion] = useState('');
  const [prefs, setPrefsState] = useState<Prefs>(readPrefs);
  const [collapsed, setCollapsedState] = useState(() => readFlag('marshall.collapsed', false));
  const [inspector, setInspectorState] = useState(() => readFlag('marshall.inspector', true));
  const [mobileNav, setMobileNav] = useState(false);
  const [palette, setPalette] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const busyRef = useRef(false);
  const prefsLoaded = useRef(false);

  /* ---------- navigation ---------- */
  const go = useCallback((p: Page) => {
    setPageState(p);
    setMobileNav(false);
    if (window.location.hash !== `#/${p}`) window.history.replaceState(null, '', `#/${p}`);
  }, []);
  useEffect(() => {
    const on = () => setPageState(readPage());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  const flag = (key: string, set: (v: boolean) => void) => (v: boolean) => {
    set(v);
    try { localStorage.setItem(key, v ? '1' : '0'); } catch { /* ignore */ }
  };
  const setCollapsed = flag('marshall.collapsed', setCollapsedState);
  const setInspector = flag('marshall.inspector', setInspectorState);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((t) => (t === msg ? null : t)), 2200);
  }, []);

  /* ---------- preferences ---------- */
  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const apply = () => {
      const light = prefs.theme === 'Light' || (prefs.theme === 'System' && mq.matches);
      root.dataset.theme = light ? 'light' : 'dark';
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#f4f6f8' : '#07090c');
    };
    apply();
    mq.addEventListener('change', apply);
    root.dataset.density = prefs.density;
    root.dataset.motion = prefs.animations ? 'on' : 'off';
    root.style.setProperty('--font-size', `${prefs.font_size}px`);
    root.style.setProperty('--math-size', `${prefs.math_size}px`);
    return () => mq.removeEventListener('change', apply);
  }, [prefs]);

  useEffect(() => {
    if (!prefsLoaded.current) return;
    try { localStorage.setItem('marshall.prefs', JSON.stringify(prefs)); } catch { /* ignore */ }
    const t = window.setTimeout(() => api.setPrefs(prefs).catch(() => undefined), 400);
    return () => window.clearTimeout(t);
  }, [prefs]);

  const setPrefs = (p: Partial<Prefs>) => setPrefsState((s) => ({ ...s, ...p }));
  const cycleTheme = () => setPrefs({ theme: prefs.theme === 'Marshall Dark' ? 'Light' : prefs.theme === 'Light' ? 'System' : 'Marshall Dark' });

  /* ---------- data ---------- */
  const refresh = useCallback(() => api.history().then(setHistory).catch(() => undefined), []);

  useEffect(() => {
    api.health().then((h) => { setOnline(true); setVersion(h.version); }).catch(() => setOnline(false));
    api.getPrefs().then((p) => { if (Object.keys(p).length) setPrefsState((s) => ({ ...s, ...p })); }).catch(() => undefined).finally(() => { prefsLoaded.current = true; });
    refresh();
  }, [refresh]);

  /* ---------- actions ---------- */
  const patch = useCallback((p: Partial<Problem>) => setProblem((s) => ({ ...s, ...p })), []);
  const focusInput = () => window.setTimeout(() => inputRef.current?.focus(), 30);

  const calculate = useCallback(async (p: Problem) => {
    if (!p.expression.trim() || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError('');
    const t0 = performance.now();
    try {
      const result = await api.solve(p);
      setRun({ result, problem: { ...p }, ms: Math.round(performance.now() - t0) });
      setHint(0);
      setOnline(true);
      saveMeta(result.id, p);
      refresh();
    } catch (e) {
      const err = e as ApiError;
      if (err.code === 'offline') setOnline(false);
      setError(err.message);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, [refresh]);

  const submit = useCallback(() => { go('workspace'); calculate(problem); }, [calculate, go, problem]);

  const newCalc = useCallback(() => {
    setProblem((s) => ({ ...emptyProblem(), mode: s.mode }));
    setRun(null);
    setError('');
    go('workspace');
    focusInput();
  }, [go]);

  const example = useCallback((p: Partial<Problem> & { expression: string; operation: Op }) => {
    const next: Problem = { ...emptyProblem(), ...p, mode: problem.mode };
    setProblem(next);
    setRun(null);
    go('workspace');
    calculate(next);
  }, [calculate, go, problem.mode]);

  const reopen = useCallback((h: HistoryItem) => {
    const meta = loadMeta(h.id);
    const op = (OPS.some((o) => o.id === h.operation) ? h.operation : 'solve') as Op;
    setProblem({ ...emptyProblem(), expression: h.expression, operation: op, mode: h.mode, ...(meta ?? {}) });
    setRun(null);
    setError('');
    go('workspace');
    focusInput();
    notify('Loaded into the editor');
  }, [go, notify]);

  const toggleFavorite = useCallback((id: string) => api.favorite(id).then(refresh).catch((e: Error) => notify(e.message)), [refresh, notify]);
  const remove = useCallback((h: HistoryItem) => api.remove(h.id).then(() => { refresh(); notify('Calculation deleted'); }).catch((e: Error) => notify(e.message)), [refresh, notify]);
  const copy = useCallback(async (text: string, label: string) => notify((await copyText(text)) ? label : 'Copy failed'), [notify]);
  const reveal = useCallback(() => {
    if (!run) return;
    const next = { ...run.problem, mode: 'resumido' as const };
    setProblem((s) => ({ ...s, mode: 'resumido' }));
    calculate(next);
  }, [run, calculate]);

  /* ---------- keyboard ---------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette((v) => !v); }
      else if (mod && e.key.toLowerCase() === 'b') { e.preventDefault(); setCollapsed(!collapsed); }
      else if (mod && e.key === 'Enter' && page === 'workspace') { e.preventDefault(); submit(); }
      else if (e.key === 'Escape') setMobileNav(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [collapsed, page, submit]);

  /* ---------- command palette ---------- */
  const commands = useMemo<Command[]>(() => {
    const list: Command[] = [];
    (['workspace', 'graph', 'library', 'history', 'favorites', 'settings'] as Page[]).forEach((p) =>
      list.push({ id: `go-${p}`, label: `Go to ${TITLES[p]}`, group: 'Navigate', icon: p === 'workspace' ? 'workspace' : p === 'graph' ? 'graph' : p === 'library' ? 'book' : p === 'history' ? 'history' : p === 'favorites' ? 'star' : 'settings', run: () => go(p) }),
    );
    OPS.forEach((o) => list.push({ id: `op-${o.id}`, label: `New ${o.label.toLowerCase()}`, hint: o.hint, group: 'Operations', icon: 'spark', run: () => { setProblem((s) => ({ ...emptyProblem(), operation: o.id, mode: s.mode })); setRun(null); setError(''); go('workspace'); focusInput(); } }));
    list.push(
      { id: 'theme', label: 'Cycle theme', hint: prefs.theme, group: 'Interface', icon: 'sun', run: cycleTheme },
      { id: 'sidebar', label: 'Toggle sidebar', hint: `${modKey} B`, group: 'Interface', icon: 'panel', run: () => setCollapsed(!collapsed) },
      { id: 'inspector', label: 'Toggle inspector', group: 'Interface', icon: 'panel', run: () => setInspector(!inspector) },
    );
    history.slice(0, 8).forEach((h) => list.push({ id: `h-${h.id}`, label: h.expression, hint: OPS.find((o) => o.id === h.operation)?.label, group: 'Recent calculations', icon: 'history', run: () => reopen(h) }));
    return list;
  }, [history, prefs.theme, collapsed, inspector, go, reopen]);

  const starred = !!(run && history.find((h) => h.id === run.result.id)?.favorite);
  const showInspector = inspector && page === 'workspace';
  const themeIcon = prefs.theme === 'Light' ? 'sun' : prefs.theme === 'System' ? 'monitor' : 'moon';

  return (
    <div className={`shell ${collapsed ? 'collapsed' : ''} ${showInspector ? 'with-inspector' : ''}`}>
      <Sidebar
        page={page}
        go={go}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileNav}
        closeMobile={() => setMobileNav(false)}
        history={history}
        online={online}
        version={version}
        onNew={newCalc}
        onOpenItem={reopen}
      />

      <div className="main">
        <header className="topbar">
          <button className="icon-btn mobile-only" onClick={() => setMobileNav(true)} aria-label="Open menu"><Icon name="menu" size={18} /></button>
          <nav className="crumb" aria-label="Breadcrumb">
            <span>Mathematical Workspace</span>
            <Icon name="chevronRight" size={13} />
            <b>{TITLES[page]}</b>
          </nav>
          <span className="spacer" />
          <button className="search-trigger" onClick={() => setPalette(true)} aria-label="Open command palette">
            <Icon name="search" size={15} />
            <span>Search or jump to…</span>
            <kbd>{modKey} K</kbd>
          </button>
          <button className="icon-btn" onClick={cycleTheme} aria-label={`Theme: ${prefs.theme}. Click to change`} title={`Theme: ${prefs.theme}`}>
            <Icon name={themeIcon} size={17} />
          </button>
          {page === 'workspace' && (
            <button className={`icon-btn ${inspector ? 'toggled' : ''}`} onClick={() => setInspector(!inspector)} aria-label="Toggle inspector" aria-pressed={inspector} title="Toggle inspector">
              <Icon name="panel" size={17} />
            </button>
          )}
        </header>

        <main className="content" key={page}>
          {page === 'workspace' && (
            <Workspace
              problem={problem}
              onChange={patch}
              onSubmit={submit}
              onClear={() => { patch({ expression: '' }); setRun(null); setError(''); focusInput(); }}
              busy={busy}
              error={error}
              run={run}
              inputRef={inputRef}
              hint={hint}
              setHint={setHint}
              onReveal={reveal}
              starred={starred}
              onCopy={copy}
              onStar={() => run && toggleFavorite(run.result.id)}
              onPlot={() => go('graph')}
              onExample={example}
              online={online}
            />
          )}
          {page === 'graph' && <GraphStudio problem={problem} onChange={patch} />}
          {page === 'history' && <History title="History" favoritesOnly={false} items={history} onOpen={reopen} onStar={(h) => toggleFavorite(h.id)} onDelete={remove} onBrowse={() => go('workspace')} />}
          {page === 'favorites' && <History title="Favorites" favoritesOnly items={history} onOpen={reopen} onStar={(h) => toggleFavorite(h.id)} onDelete={remove} onBrowse={() => go('workspace')} />}
          {page === 'library' && <Library onOpen={(p) => example({ ...p })} />}
          {page === 'settings' && <Settings prefs={prefs} set={setPrefs} version={version} online={online} />}
        </main>

        <footer className="foot">
          <span>MARSHALL <i>·</i> Mathematical Workspace</span>
          <span>Exactness first <i>·</i> Local by design</span>
        </footer>
      </div>

      {showInspector && <Inspector problem={problem} run={run} onClose={() => setInspector(false)} />}
      {palette && <CommandPalette commands={commands} onClose={() => setPalette(false)} />}
      {toast && <div className="toast" role="status"><Icon name="check" size={15} /> {toast}</div>}
    </div>
  );
}

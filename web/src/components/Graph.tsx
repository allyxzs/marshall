import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as RPointerEvent } from 'react';
import { api } from '../api';
import type { GraphPoint } from '../types';
import { Icon } from '../icons';

interface View { xmin: number; xmax: number }
const DEFAULT_VIEW: View = { xmin: -10, xmax: 10 };
const PAD = { l: 46, r: 16, t: 14, b: 28 };

function niceStep(span: number, target = 8): number {
  const raw = span / target;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / mag;
  return (n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10) * mag;
}

function ticks(min: number, max: number): number[] {
  const step = niceStep(max - min);
  const out: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max + step * 1e-6; v += step) out.push(Math.abs(v) < step * 1e-9 ? 0 : v);
  return out;
}

const fmt = (v: number) => {
  if (v === 0) return '0';
  const a = Math.abs(v);
  if (a >= 1e5 || a < 1e-3) return v.toExponential(1).replace('e+', 'e');
  return String(Number(v.toPrecision(4)));
};

function yRange(points: GraphPoint[], xmin: number, xmax: number): [number, number] {
  const ys = points.filter((p) => p[1] !== null && p[0] >= xmin && p[0] <= xmax).map((p) => p[1] as number);
  if (ys.length < 2) return [-5, 5];
  ys.sort((a, b) => a - b);
  const q = (f: number) => ys[Math.min(ys.length - 1, Math.max(0, Math.round(f * (ys.length - 1))))];
  let lo = q(0.02);
  let hi = q(0.98);
  const mn = ys[0];
  const mx = ys[ys.length - 1];
  if (mx - mn < (hi - lo) * 1.8 + 1e-9) { lo = mn; hi = mx; }
  if (hi - lo < 1e-9) { lo -= 1; hi += 1; }
  let span = hi - lo;
  lo -= span * 0.12;
  hi += span * 0.12;
  span = hi - lo;
  if (lo > 0 && lo < span * 0.8) lo = -span * 0.05;
  if (hi < 0 && -hi < span * 0.8) hi = span * 0.05;
  return [lo, hi];
}

function inlineStyles(src: Element, dst: Element) {
  const props = ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'opacity', 'font-family', 'font-size', 'text-anchor'];
  const cs = getComputedStyle(src);
  const dstEl = dst as SVGElement;
  props.forEach((p) => dstEl.style.setProperty(p, cs.getPropertyValue(p)));
  const a = Array.from(src.children);
  const b = Array.from(dst.children);
  a.forEach((child, i) => b[i] && inlineStyles(child, b[i]));
}

export function Graph({
  expression,
  variable = 'x',
  height = 340,
  onError,
}: {
  expression: string;
  variable?: string;
  height?: number;
  onError?: (message: string) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(720);
  const [view, setView] = useState<View>(DEFAULT_VIEW);
  const [points, setPoints] = useState<GraphPoint[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const [hoverX, setHoverX] = useState<number | null>(null);
  const drag = useRef<{ x: number; view: View } | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(Math.max(280, el.clientWidth)));
    ro.observe(el);
    setWidth(Math.max(280, el.clientWidth));
    return () => ro.disconnect();
  }, []);

  useEffect(() => setView(DEFAULT_VIEW), [expression, variable]);

  useEffect(() => {
    const ctrl = new AbortController();
    setStatus((s) => (s === 'ready' ? s : 'loading'));
    const timer = setTimeout(() => {
      const span = view.xmax - view.xmin;
      api
        .graph(expression, variable, view.xmin - span * 0.3, view.xmax + span * 0.3, 400, ctrl.signal)
        .then((d) => { setPoints(d.points); setStatus('ready'); setError(''); })
        .catch((e: Error) => {
          if (e.name === 'AbortError') return;
          setStatus('error'); setError(e.message); onError?.(e.message);
        });
    }, 130);
    return () => { clearTimeout(timer); ctrl.abort(); };
  }, [expression, variable, view.xmin, view.xmax]);

  const plotW = width - PAD.l - PAD.r;
  const plotH = height - PAD.t - PAD.b;
  const [ymin, ymax] = useMemo(() => yRange(points, view.xmin, view.xmax), [points, view.xmin, view.xmax]);
  const px = useCallback((x: number) => PAD.l + ((x - view.xmin) / (view.xmax - view.xmin)) * plotW, [view, plotW]);
  const py = useCallback((y: number) => PAD.t + ((ymax - y) / (ymax - ymin)) * plotH, [ymin, ymax, plotH]);

  const path = useMemo(() => {
    const jump = (ymax - ymin) * 0.6;
    let d = '';
    let pen = false;
    let prev: number | null = null;
    for (const [x, y] of points) {
      if (y === null) { pen = false; prev = null; continue; }
      if (prev !== null && Math.sign(prev) !== Math.sign(y) && Math.abs(y - prev) > jump) pen = false;
      const cy = Math.max(-1e4, Math.min(1e4, py(y)));
      d += `${pen ? 'L' : 'M'}${px(x).toFixed(1)} ${cy.toFixed(1)}`;
      pen = true;
      prev = y;
    }
    return d;
  }, [points, px, py, ymin, ymax]);

  const xt = useMemo(() => ticks(view.xmin, view.xmax), [view]);
  const yt = useMemo(() => ticks(ymin, ymax), [ymin, ymax]);

  const hover = useMemo(() => {
    if (hoverX === null) return null;
    const x = view.xmin + ((hoverX - PAD.l) / plotW) * (view.xmax - view.xmin);
    let best: GraphPoint | null = null;
    for (const p of points) if (p[1] !== null && (best === null || Math.abs(p[0] - x) < Math.abs(best[0] - x))) best = p;
    if (!best || Math.abs(best[0] - x) > (view.xmax - view.xmin) / 60) return { x, y: null as number | null };
    return { x: best[0], y: best[1] };
  }, [hoverX, points, view, plotW]);

  const zoom = useCallback((factor: number, anchor = 0.5) => {
    setView((v) => {
      const span = v.xmax - v.xmin;
      const next = Math.min(1e4, Math.max(1e-3, span * factor));
      const a = v.xmin + span * anchor;
      return { xmin: a - next * anchor, xmax: a + next * (1 - anchor) };
    });
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = svg.getBoundingClientRect();
      const anchor = Math.min(1, Math.max(0, (e.clientX - rect.left - PAD.l) / plotW));
      zoom(Math.exp(e.deltaY * 0.0014), anchor);
    };
    svg.addEventListener('wheel', onWheel, { passive: false });
    return () => svg.removeEventListener('wheel', onWheel);
  }, [plotW, zoom]);

  const onDown = (e: RPointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    drag.current = { x: e.clientX, view };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: RPointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (drag.current) {
      const span = drag.current.view.xmax - drag.current.view.xmin;
      const shift = -((e.clientX - drag.current.x) / plotW) * span;
      setView({ xmin: drag.current.view.xmin + shift, xmax: drag.current.view.xmax + shift });
    }
    setHoverX(e.clientX - rect.left);
  };
  const onUp = () => { drag.current = null; };

  const exportSvg = () => {
    const svg = svgRef.current;
    if (!svg) return;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    inlineStyles(svg, clone);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bg.setAttribute('width', '100%');
    bg.setAttribute('height', '100%');
    bg.setAttribute('fill', getComputedStyle(document.documentElement).getPropertyValue('--surface').trim() || '#10151b');
    clone.insertBefore(bg, clone.firstChild);
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'marshall-graph.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  const zeroX = view.xmin <= 0 && view.xmax >= 0 ? px(0) : null;
  const zeroY = ymin <= 0 && ymax >= 0 ? py(0) : null;
  const tipLeft = hover ? Math.min(Math.max(px(hover.x) + 12, 8), width - 150) : 0;

  return (
    <div className="graph">
      <div className="graph-bar">
        <span className="mono muted">
          {variable} ∈ [{fmt(view.xmin)}, {fmt(view.xmax)}]
        </span>
        <span className="spacer" />
        <button className="icon-btn" aria-label="Zoom in" title="Zoom in" onClick={() => zoom(0.6)}><Icon name="zoomIn" /></button>
        <button className="icon-btn" aria-label="Zoom out" title="Zoom out" onClick={() => zoom(1 / 0.6)}><Icon name="zoomOut" /></button>
        <button className="icon-btn" aria-label="Reset view" title="Reset view" onClick={() => setView(DEFAULT_VIEW)}><Icon name="reset" /></button>
        <button className="icon-btn" aria-label="Export as SVG" title="Export as SVG" onClick={exportSvg}><Icon name="download" /></button>
      </div>
      <div className="graph-stage" style={{ height }} ref={wrapRef}>
        <svg
          ref={svgRef}
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Graph of ${expression}`}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onPointerLeave={() => { onUp(); setHoverX(null); }}
        >
          <defs>
            <clipPath id="plot-clip"><rect x={PAD.l} y={PAD.t} width={plotW} height={plotH} /></clipPath>
          </defs>
          <g className="g-grid">
            {xt.map((v) => <line key={`x${v}`} x1={px(v)} x2={px(v)} y1={PAD.t} y2={PAD.t + plotH} />)}
            {yt.map((v) => <line key={`y${v}`} x1={PAD.l} x2={PAD.l + plotW} y1={py(v)} y2={py(v)} />)}
          </g>
          <g className="g-axis">
            {zeroX !== null && <line x1={zeroX} x2={zeroX} y1={PAD.t} y2={PAD.t + plotH} />}
            {zeroY !== null && <line x1={PAD.l} x2={PAD.l + plotW} y1={zeroY} y2={zeroY} />}
          </g>
          <g className="g-labels">
            {xt.map((v) => <text key={`xl${v}`} x={px(v)} y={height - 9} textAnchor="middle">{fmt(v)}</text>)}
            {yt.map((v) => <text key={`yl${v}`} x={PAD.l - 8} y={py(v) + 3.5} textAnchor="end">{fmt(v)}</text>)}
          </g>
          <g clipPath="url(#plot-clip)">
            <path className="g-curve" d={path} />
            {hover && hover.y !== null && (
              <g>
                <line className="g-cross" x1={px(hover.x)} x2={px(hover.x)} y1={PAD.t} y2={PAD.t + plotH} />
                <circle className="g-dot" cx={px(hover.x)} cy={py(hover.y)} r={4.5} />
              </g>
            )}
          </g>
        </svg>
        {hover && (
          <div className="graph-tip mono" style={{ left: tipLeft, top: PAD.t + 6 }}>
            <span>{variable} = {fmt(hover.x)}</span>
            <span>{hover.y === null ? 'undefined' : `f = ${fmt(hover.y)}`}</span>
          </div>
        )}
        {status === 'loading' && <div className="graph-overlay"><span className="spinner" /> Sampling…</div>}
        {status === 'error' && <div className="graph-overlay error"><Icon name="alert" /> {error}</div>}
      </div>
      <p className="graph-foot muted">Drag to pan · scroll to zoom · gaps mark undefined or non-finite samples</p>
    </div>
  );
}

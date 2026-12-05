import type { GraphPoint, HistoryItem, Prefs, Problem, SolveResult } from './types';

export class ApiError extends Error {
  code?: string;
  constructor(message: string, code?: string) {
    super(message);
    this.code = code;
  }
}

const OFFLINE = 'Cannot reach the local MARSHALL engine. Start the API on port 8000 and try again.';

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ApiError(OFFLINE, 'offline');
  }
  let data: any = null;
  try {
    data = await res.json();
  } catch {
    /* empty or non-JSON body */
  }
  if (!res.ok) {
    if (data === null && res.status >= 500) throw new ApiError(OFFLINE, 'offline');
    const d = data?.detail;
    const message =
      typeof d === 'string' ? d : Array.isArray(d) ? d[0]?.msg ?? 'Invalid request.' : d?.message ?? `Request failed (${res.status}).`;
    throw new ApiError(message, d?.code);
  }
  return data as T;
}

const json = (body: unknown): RequestInit => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

export const api = {
  health: () => request<{ status: string; version: string; engine: string; database: string }>('/api/health'),

  solve(p: Problem, signal?: AbortSignal) {
    const body: Record<string, unknown> = {
      expression: p.expression.trim(),
      operation: p.operation,
      variable: p.variable || 'x',
      mode: p.mode,
    };
    if (p.operation === 'limit') body.point = p.point.trim();
    if (p.operation === 'integral' && p.lower.trim() && p.upper.trim()) {
      body.lower = p.lower.trim();
      body.upper = p.upper.trim();
    }
    return request<SolveResult>('/api/solve', { ...json(body), signal });
  },

  graph(expression: string, variable: string, start: number, end: number, samples: number, signal?: AbortSignal) {
    return request<{ points: GraphPoint[] }>('/api/graph', {
      ...json({ expression, variable: variable || 'x', start, end, samples }),
      signal,
    });
  },

  history: (q = '') => request<HistoryItem[]>(`/api/history?q=${encodeURIComponent(q)}`),
  favorite: (id: string) => request<{ updated: boolean }>(`/api/history/${id}/favorite`, { method: 'POST' }),
  remove: (id: string) => request<{ deleted: boolean }>(`/api/history/${id}`, { method: 'DELETE' }),
  getPrefs: () => request<Partial<Prefs>>('/api/preferences'),
  setPrefs: (p: Prefs) => request<Prefs>('/api/preferences', json(p)),
};

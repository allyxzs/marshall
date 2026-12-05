export type Op = 'simplify' | 'factor' | 'solve' | 'derivative' | 'integral' | 'limit' | 'plot';
export type Mode = 'simples' | 'resumido' | 'avancado' | 'guiado';
export type Page = 'workspace' | 'graph' | 'history' | 'favorites' | 'library' | 'settings';

export interface Problem {
  expression: string;
  operation: Op;
  variable: string;
  point: string;
  lower: string;
  upper: string;
  mode: Mode;
}

export type VerificationStatus =
  | 'verified'
  | 'partially_verified'
  | 'verification_failed'
  | 'inconclusive'
  | 'not_verified';

export interface Verification {
  status: VerificationStatus;
  detail?: string;
}

export interface SolveResult {
  id: string;
  operation: Op | 'ode';
  mode: Mode;
  expression: string;
  normalized?: string;
  steps: string[];
  latex: string | null;
  result: string | null;
  verification: Verification;
  alerts: string[];
  created: number;
}

export interface HistoryItem {
  id: string;
  expression: string;
  operation: Op | 'ode';
  mode: Mode;
  result: string;
  created: number;
  favorite: number;
}

export interface Prefs {
  theme: string;
  density: string;
  font_size: number;
  math_size: number;
  animations: boolean;
  language: string;
}

export type GraphPoint = [number, number | null];

export interface Run {
  result: SolveResult;
  problem: Problem;
  ms: number;
}

export interface LibraryItem {
  id: string;
  category: 'Algebra' | 'Calculus' | 'Limits' | 'Graphs';
  title: string;
  note: string;
  problem: Partial<Problem> & { expression: string; operation: Op };
}

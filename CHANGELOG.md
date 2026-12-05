# Changelog

## 0.3.0 — Interface update

- Redesigned the workspace: live KaTeX preview of the typed expression, math keypad, operation selector with variable, limit point and definite-integral bounds.
- Results are shown as a single equation with verification badge, domain notes, timing and resolution details; Simple / Summary / Advanced control the depth, Guided keeps the answer on the server and re-solves when revealed.
- New Graph Studio: pan, zoom, hover readout, SVG export; poles and undefined samples are gaps.
- New command palette (Ctrl/⌘ K), searchable History, Favorites, Formula library and Settings (theme, text/math size, density, motion) persisted through `/api/preferences`.
- Proper Light theme and System option, collapsible sidebar and inspector, mobile drawer, keyboard navigation, reduced-motion support.
- Interface code split into typed modules; no runtime network requests for fonts.
- Fixed: Guided "Reveal solution" now actually computes and shows the answer; sidebar entries that did nothing were replaced by working pages.
- Backend logic unchanged; only version strings bumped.

## 0.2.0 — Mathematical Workspace

- Added a React/TypeScript responsive workspace with MARSHALL visual identity, navigation, expression editor, result view, inspector, responsive sidebar and Light/Dark preference.
- Connected frontend to a local FastAPI + SymPy service.
- Added a restricted Python AST parser for API expressions, structured errors, graph point sampling and SQLite history/favorite/preferences endpoints.
- Added KaTeX rendering and a guided mode whose API response omits result and LaTeX fields.
- Preserved the v0.1 Python API/CLI; tightened its scalar expression parser to bounded AST conversion.
- Added backend unit/integration checks and frontend production build.

### Known gaps

See [docs/VALIDATION.md](docs/VALIDATION.md) for executed checks and unimplemented scope. In particular, Graph Studio is a sampled preview; the web EDO solver, plotting exports, calculation timeouts/isolation, full settings, notebook organization and mobile/browser E2E coverage are not included.

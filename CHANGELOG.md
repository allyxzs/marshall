# Changelog

## 0.2.0 — Mathematical Workspace

- Added a React/TypeScript responsive workspace with MARSHALL visual identity, navigation, expression editor, result view, inspector, responsive sidebar and Light/Dark preference.
- Connected frontend to a local FastAPI + SymPy service.
- Added a restricted Python AST parser for API expressions, structured errors, graph point sampling and SQLite history/favorite/preferences endpoints.
- Added KaTeX rendering and a guided mode whose API response omits result and LaTeX fields.
- Preserved the v0.1 Python API/CLI; tightened its scalar expression parser to bounded AST conversion.
- Added backend unit/integration checks and frontend production build.

### Known gaps

See [docs/VALIDATION.md](docs/VALIDATION.md) for executed checks and unimplemented scope. In particular, Graph Studio is a sampled preview; the web EDO solver, plotting exports, calculation timeouts/isolation, full settings, notebook organization and mobile/browser E2E coverage are not included.

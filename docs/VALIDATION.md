# Validation report — v0.3.0

## Executed for the interface update

- The full TypeScript source under `web/src` was bundled with esbuild (React, KaTeX) without errors.
- A scripted Chromium session drove the bundled interface against the real route functions of `api/marshall_api/main.py` (SymPy, SQLite) and passed these checks: live preview and multiplication hint, backend error display, solve / limit / indefinite and definite integral results, *Verified* badge on antiderivatives, favorites, Guided mode withholding the answer and revealing it, Graph Studio hover and zoom, history search/delete/favorites, restoring the limit point when reopening, command palette, theme persistence across reload, sidebar collapse shortcut, and no horizontal overflow at 390 px.
- All screenshots and the GIF in `assets/` were captured from that session.

## Not executed here

- `npm ci`, `vite build` and `tsc -b` with the real `@types/react` (no network in the build environment). A type check with minimal stand-in React types found no non-trivial errors, but CI is the authority.
- The Python test suite with real FastAPI/pydantic. The backend logic was not modified in this release.
- Firefox/Safari, real touch devices, screen-reader testing, and accessibility audits.

## Known technical constraints

The web API AST parser allows scalar arithmetic, a bounded exponent, declared variables, the constants `pi`/`E`, and a fixed list of one-argument functions. Graph points are sampled by SymPy substitution. The API does not claim detected extrema, roots, asymptotes or proof for CAS outputs. No execution timeout or memory isolation exists; keep the server on loopback. The legacy CLI ODE parser is not safe for untrusted input.

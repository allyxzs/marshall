<div align="center">
<img src="assets/marshall-logo.png" alt="MARSHALL" width="520" />

# MARSHALL v0.2.0
### Mathematical Workspace

**Mathematics, with precision.**

A local-first workspace that connects a symbolic Python engine to a responsive React interface.
</div>

## Workspace

The v0.2.0 interface introduces a three-column dark workspace, collapsible navigation, mathematical input panel, KaTeX-rendered results, a contextual inspector, recent calculations and guided practice. The API runs locally and stores history and preferences in SQLite. No paid model or API key is required.

![MARSHALL visual preview](assets/marshall-preview.png)

> This repository preview is a visual concept image. It is not a screenshot captured from a running v0.2.0 build.

## Included capabilities

- Symbolic simplify, factor, solve, derivative, integral and limit through the API; existing Python API and CLI remain available.
- Four explanation settings, including a guided response that omits the final answer from its payload.
- KaTeX rendering, formula examples, responsive layout and theme preference persistence.
- Safe AST-based expression parser for the web API with a function allowlist, expression length/node bounds and exponent bound.
- SymPy-backed graph sampling; non-finite samples are represented as gaps.
- Local SQLite calculation history, favorites and settings endpoints.
- Dark visual system, Light toggle, mobile sidebar and reduced-motion CSS support.

## Start locally

Requirements: Python 3.10+, Node.js 20+.

```bash
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
python -m pip install -e '.[api,test]'
uvicorn marshall_api.main:app --app-dir api --reload --port 8000
```

In a second terminal:

```bash
cd web
npm ci
npm run dev
```

Open the local Vite URL printed in the terminal. The app proxies `/api` to `127.0.0.1:8000`. API health: `/api/health`; interactive API reference: `/docs`.

Existing CLI remains available after installing the package:

```bash
marshall solve 'x^2 - 5*x + 6' --mode simples
marshall limit 'sin(x)/x' --at 0 --mode avancado
```

## API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Runtime status |
| POST | `/api/solve` | Symbolic calculations and guided session response |
| POST | `/api/graph` | Safe sampled function points |
| GET | `/api/history` | Search recent local calculations |
| DELETE | `/api/history/{id}` | Delete a calculation |
| POST | `/api/history/{id}/favorite` | Favorite a calculation |
| GET/POST | `/api/preferences` | Read/write local interface settings |

Request and response schemas are visible in FastAPI's OpenAPI page while the service is running.

## Architecture

```text
web/                 React + TypeScript + Vite UI
api/marshall_api/    FastAPI boundary, AST parser, CAS routes, SQLite
src/marshall/        preserved Python engine and CLI
assets/              original MARSHALL logo and existing project visuals
tests/               backend and legacy behavior checks
docs/                validation and technical notes
```

The web parser does not evaluate Python source. It translates a narrow AST grammar into SymPy objects. The legacy EDO pathway is preserved, but the web EDO operation currently returns an explicit unsupported message rather than a simulated answer.

## Limits in this release

Graph Studio currently draws a sampled 2D function preview; export, pan/zoom controls, derivatives/antiderivatives overlays and advanced feature detection are not implemented. The dedicated calculator, notebook/folder organization, PDF export, full bilingual UI, parameter sliders, timeout/process isolation, request throttling and full preference controls remain future work. The web API does not yet implement ODE solving. The legacy CLI's EDO parser still needs a security-focused rewrite before being used with untrusted input. This local-first release is intended for a trusted single-user machine, not public network exposure.

## Credits

Created by [@allyxzs](https://github.com/allyxzs). Original project identity, logo and MIT license are retained.

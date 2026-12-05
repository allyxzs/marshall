<div align="center">

<img src="assets/banner.png" alt="MARSHALL — Mathematics, with precision." width="100%" />

<br/>

[![CI](https://github.com/allyxzs/Marshall/actions/workflows/ci.yml/badge.svg)](https://github.com/allyxzs/Marshall/actions/workflows/ci.yml)
![Version](https://img.shields.io/badge/version-0.3.0-66d0f8?style=flat-square)
![Python](https://img.shields.io/badge/python-3.10%2B-3776ab?style=flat-square&logo=python&logoColor=white)
![React](https://img.shields.io/badge/react-18-149eca?style=flat-square&logo=react&logoColor=white)
![SymPy](https://img.shields.io/badge/engine-SymPy-3b5526?style=flat-square)
![Local first](https://img.shields.io/badge/local--first-no%20API%20key-5fd4a0?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-lightgrey?style=flat-square)

**A local-first mathematical workspace.** Type a problem, see it typeset instantly, get an exact symbolic answer — and know how far it was verified.

</div>

<br/>

<p align="center">
  <img src="assets/marshall-demo.gif" alt="MARSHALL in action: typing an equation, solving it, taking a limit, plotting and switching theme" width="880" />
</p>

<p align="center"><sub>Real capture of the interface running against the local engine.</sub></p>

## What's new in 0.3 — the interface update

The workspace was redesigned around one idea: **the mathematics is the interface**.

| | |
|---|---|
| **Live typesetting** | Every keystroke is rendered with KaTeX in a preview panel, wrapped in the operation you chose (`lim`, `∫`, `d/dx`…). Mistakes such as `2x` get a hint before you even submit. |
| **Math keypad** | One-tap `√`, `π`, `sin`, `eˣ`, `|x|` and friends insert at the caret and wrap your selection. |
| **Honest results** | The answer is shown as one equation, with a verification badge (*Verified*, *Partially verified*, *Not independently verified*), domain notes and step-by-step resolution details. |
| **Three explanation depths + Guided** | *Simple*, *Summary* and *Advanced* control how much is shown. *Guided* gives hints only — the server never sends the answer until you reveal it. |
| **Graph Studio** | Interactive SVG plot: drag to pan, scroll to zoom, hover to read values, export as SVG. Poles and undefined points are drawn as gaps, never joined. |
| **Command palette** | `Ctrl/⌘ + K` jumps anywhere, starts any operation or reopens a past calculation. |
| **History, favorites, library** | Searchable local history with full parameters restored, starred results, and a curated formula library. |
| **Two themes, one system** | Marshall Dark, Light or follow-the-OS, plus text/math size, density and motion controls — persisted locally. |
| **Responsive & accessible** | Drawer navigation on phones, collapsible sidebar and inspector, keyboard-first, visible focus, reduced-motion support. |

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="assets/screens/01-workspace.png" alt="Workspace home" /><br/><sub><b>Workspace</b> — start from a blank problem or a quick-start tile.</sub></td>
    <td width="50%"><img src="assets/screens/03-limit-domain-note.png" alt="Limit result with domain note" /><br/><sub><b>Domain-aware results</b> — the limit exists even though f(0) is undefined, and Marshall says so.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="assets/screens/05-graph-studio.png" alt="Graph Studio" /><br/><sub><b>Graph Studio</b> — pan, zoom, hover readout and SVG export.</sub></td>
    <td width="50%"><img src="assets/screens/04-guided.png" alt="Guided practice" /><br/><sub><b>Guided practice</b> — hints first; the answer stays on the server.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="assets/screens/08-command-palette.png" alt="Command palette" /><br/><sub><b>Command palette</b> — <code>Ctrl/⌘ K</code> to reach everything.</sub></td>
    <td width="50%"><img src="assets/screens/10-light-result.png" alt="Light theme" /><br/><sub><b>Light theme</b> — the same system, tuned for bright rooms.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="assets/screens/06-library.png" alt="Formula library" /><br/><sub><b>Formula library</b> — curated problems that run in one click.</sub></td>
    <td width="50%"><img src="assets/screens/07-history.png" alt="History" /><br/><sub><b>History</b> — searchable, with favorites, stored locally in SQLite.</sub></td>
  </tr>
</table>

<p align="center">
  <img src="assets/mobile.png" alt="Mobile layout" width="760" /><br/>
  <sub><b>Mobile</b> — the same workspace, with drawer navigation.</sub>
</p>

## Capabilities

- Symbolic **simplify, factor, solve, derivative, integral (indefinite and definite) and limit** through the API; the Python API and CLI remain available.
- Verification that only claims what was actually checked — for example, antiderivatives are verified by differentiating the result.
- Safe, AST-based expression parser for the web API: function allow-list, length/node limits and an exponent bound. Python source is never evaluated.
- SymPy-backed graph sampling; non-finite samples become gaps.
- Local SQLite history, favorites and preferences. No account, no telemetry, no API key.

## Start locally

Requirements: Python 3.10+ and Node.js 20+.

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

Open the local Vite URL printed in the terminal. The app proxies `/api` to `127.0.0.1:8000`. API health: `/api/health`; interactive reference: `/docs`.

The CLI is available after installing the package:

```bash
marshall solve 'x^2 - 5*x + 6' --mode simples
marshall limit 'sin(x)/x' --at 0 --mode avancado
```

### Keyboard

| Shortcut | Action |
|---|---|
| `Ctrl/⌘ + K` | Command palette |
| `Ctrl/⌘ + Enter` | Calculate |
| `Ctrl/⌘ + B` | Collapse or expand the sidebar |
| `Esc` | Close dialogs and the mobile menu |

## API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Runtime status |
| POST | `/api/solve` | Symbolic calculations and guided session response |
| POST | `/api/graph` | Safe sampled function points |
| GET | `/api/history` | Search recent local calculations |
| DELETE | `/api/history/{id}` | Delete a calculation |
| POST | `/api/history/{id}/favorite` | Toggle a favorite |
| GET/POST | `/api/preferences` | Read/write local interface settings |

## Architecture

```text
web/                 React + TypeScript + Vite interface
  src/components/    Composer, Result, Graph, Sidebar, Inspector, CommandPalette
  src/pages/         Workspace, Graph Studio, History, Library, Settings
  src/tex.ts         Live expression → LaTeX preview
api/marshall_api/    FastAPI boundary, AST parser, CAS routes, SQLite
src/marshall/        Python engine and CLI
assets/              Logo, banner, screenshots and demo
tests/  docs/        Backend checks, validation notes and technical docs
```

The interface never evaluates user input itself: the preview in `tex.ts` only typesets, and every result comes from the engine.

## Known limits

Graph Studio plots one function at a time and does not detect extrema, roots or asymptotes. The web API does not solve ODEs yet (the Python CLI does), and the CLI's ODE parser needs a security-focused rewrite before use with untrusted input. There is no calculation timeout or process isolation, so this release is intended for a trusted single-user machine, not public network exposure. The interface is English only for now. See [docs/VALIDATION.md](docs/VALIDATION.md) for what was and was not verified.

## Credits

Created by [@allyxzs](https://github.com/allyxzs). Original project identity, logo and MIT license are retained.

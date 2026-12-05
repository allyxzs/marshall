# Validation report — v0.2.0

## Executed in this workspace

- `npm install --no-audit --no-fund` completed and produced the checked-in lockfile.
- `npm run build` passed: TypeScript project build and Vite production bundle.
- `PYTHONPATH=src:api python -m unittest discover -s tests -v` exercises the original three examples, guided payload secrecy, parser rejection, primitive verification, SQLite history and graph discontinuity gaps.

## Not validated here

- Browser end-to-end tests and real runtime screenshots.
- Full dependency audit, type checking beyond the production build, concurrency stress, memory/time isolation, and cross-platform behavior.
- Browser UI of all requested screens (calculator, Lab, full history/settings, light theme, mobile screenshot). Several are partial or unimplemented.

## Known technical constraints

The web API AST parser allows scalar arithmetic, a bounded exponent, declared variables, constants `pi`/`E`, and a fixed list of one-argument functions. Graph points are sampled by SymPy substitution; poles/complex/non-finite values become gaps. The API does not claim detected extrema, roots, asymptotes, intersections or mathematical proof for CAS outputs. Verification status differentiates checks from inconclusive CAS outputs. The existing CLI EDO parser uses a separate parsing path and is not safe for untrusted inputs. No hard execution timeout or process memory isolation is implemented; keep the server on loopback.

from __future__ import annotations
import argparse, json
from .engine import Problem, MarshallError, solve_problem

def main():
    p = argparse.ArgumentParser(prog="marshall", description="MARSHALL | núcleo matemático simbólico")
    p.add_argument("operation", choices=["simplify","factor","solve","derivative","integral","limit","ode"])
    p.add_argument("expression")
    p.add_argument("--var", default="x"); p.add_argument("--mode", default="resumido", choices=["simples","resumido","avancado","guiado"])
    p.add_argument("--at", dest="point"); p.add_argument("--from", dest="lower"); p.add_argument("--to", dest="upper"); p.add_argument("--initial")
    p.add_argument("--json", action="store_true")
    a = p.parse_args()
    try:
        result = solve_problem(Problem(a.operation,a.expression,a.var,a.mode,a.point,a.lower,a.upper,a.initial))
        print(json.dumps(result, ensure_ascii=False, indent=2) if a.json else result["response"])
    except MarshallError as e:
        p.error(str(e))
if __name__ == "__main__": main()

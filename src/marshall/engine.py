"""Small, auditable symbolic core. Natural-language parsing is intentionally out of scope."""
from __future__ import annotations
from dataclasses import dataclass
import ast, re
from typing import Any
import sympy as sp
from sympy.parsing.sympy_parser import parse_expr, standard_transformations, implicit_multiplication_application, convert_xor

class MarshallError(ValueError):
    """Input is ambiguous, unsupported, or mathematically invalid."""

@dataclass(frozen=True)
class Problem:
    operation: str
    expression: str
    variable: str = "x"
    mode: str = "resumido"
    point: str | None = None
    lower: str | None = None
    upper: str | None = None
    initial: str | None = None

SAFE_FUNCS = {"sin": sp.sin, "cos": sp.cos, "tan": sp.tan, "exp": sp.exp, "log": sp.log,
              "sqrt": sp.sqrt, "Abs": sp.Abs, "abs": sp.Abs, "asin": sp.asin, "acos": sp.acos,
              "atan": sp.atan, "sinh": sp.sinh, "cosh": sp.cosh}
SAFE_CONSTS = {"pi": sp.pi, "E": sp.E, "I": sp.I}
TRANSFORMS = standard_transformations + (implicit_multiplication_application, convert_xor)


def parse_safe(text: str, variables: set[str] = frozenset()) -> sp.Expr:
    """Parse a bounded arithmetic AST; never evaluate source text as Python."""
    if not isinstance(text, str) or not text.strip() or len(text) > 300:
        raise MarshallError("A expressão deve ser texto não vazio com até 300 caracteres.")
    try: tree=ast.parse(text.replace("^", "**"), mode="eval")
    except SyntaxError as exc: raise MarshallError(f"Sintaxe inválida na coluna {exc.offset or 1}.") from exc
    count=0
    def convert(node):
        nonlocal count
        count+=1
        if count>120: raise MarshallError("Expressão excede o limite de complexidade.")
        if isinstance(node,ast.Constant) and isinstance(node.value,(int,float)):
            return sp.Integer(node.value) if isinstance(node.value,int) else sp.Float(node.value)
        if isinstance(node,ast.Name):
            if node.id in variables:return sp.Symbol(node.id,real=True)
            if node.id in SAFE_CONSTS:return SAFE_CONSTS[node.id]
            raise MarshallError("Símbolo não declarado: "+node.id)
        if isinstance(node,ast.BinOp) and type(node.op) in (ast.Add,ast.Sub,ast.Mult,ast.Div,ast.Pow):
            a,b=convert(node.left),convert(node.right)
            if isinstance(node.op,ast.Pow) and b.is_number and abs(float(b))>100: raise MarshallError("Expoente excede o limite de 100.")
            if isinstance(node.op,ast.Add):return a+b
            if isinstance(node.op,ast.Sub):return a-b
            if isinstance(node.op,ast.Mult):return a*b
            if isinstance(node.op,ast.Div):return a/b
            return a**b
        if isinstance(node,ast.UnaryOp) and isinstance(node.op,(ast.UAdd,ast.USub)):return convert(node.operand)*(-1 if isinstance(node.op,ast.USub) else 1)
        if isinstance(node,ast.Call) and isinstance(node.func,ast.Name) and node.func.id in SAFE_FUNCS and not node.keywords and len(node.args)==1:return SAFE_FUNCS[node.func.id](convert(node.args[0]))
        raise MarshallError("Use operadores aritméticos, variáveis declaradas e funções permitidas.")
    result=convert(tree.body)
    if not isinstance(result,sp.Expr):raise MarshallError("A entrada precisa ser uma expressão escalar.")
    return result


def _math(p: Problem) -> tuple[str, sp.Expr, list[str], list[str]]:
    x = sp.Symbol(p.variable, real=True)
    op = p.operation.lower()
    expr = None if op in {"ode", "edo"} else parse_safe(p.expression, {p.variable})
    steps: list[str] = []; alerts: list[str] = []
    if op in {"simplify", "simplificar"}:
        result = sp.simplify(expr); steps = ["Normalizar e simplificar a expressão."]
    elif op in {"factor", "fatorar"}:
        result = sp.factor(expr); steps = ["Fatorar simbolicamente."]
    elif op in {"solve", "resolver"}:
        result = sp.solve(sp.Eq(expr, 0), x); steps = [f"Resolver {sp.latex(expr)} = 0 para {p.variable}."]
    elif op in {"derivative", "derivar", "diff"}:
        result = sp.diff(expr, x); steps = ["Aplicar as regras de derivação e simplificar."]
    elif op in {"integral", "integrar", "integrate"}:
        if p.lower is not None or p.upper is not None:
            if p.lower is None or p.upper is None: raise MarshallError("Integral definida requer limite inferior e superior.")
            a, b = parse_safe(p.lower, {p.variable}), parse_safe(p.upper, {p.variable})
            result = sp.integrate(expr, (x, a, b)); steps = [f"Integrar em {p.variable} de {sp.latex(a)} a {sp.latex(b)}."]
            for endpoint in (a, b):
                if expr.subs(x, endpoint).has(sp.zoo, sp.nan) or expr.subs(x, endpoint) in (sp.zoo, sp.nan): alerts.append(f"Integrando singular no extremo {p.variable}={sp.latex(endpoint)}: integral imprópria; o valor do CAS pressupõe convergência apropriada.")
        else:
            result = sp.integrate(expr, x); steps = [f"Encontrar uma primitiva em {p.variable}."]
            if result.has(sp.Integral): alerts.append("O integrador deixou uma integral não avaliada; resultado formal/incompleto.")
    elif op in {"limit", "limite"}:
        if p.point is None: raise MarshallError("Limite requer o ponto de aproximação.")
        a = parse_safe(p.point, {p.variable})
        result = sp.limit(expr, x, a); steps = [f"Calcular o limite quando {p.variable} tende a {sp.latex(a)}."]
        if expr.subs(x, a).has(sp.zoo, sp.nan) or expr.subs(x, a) in (sp.zoo, sp.nan): alerts.append(f"A expressão original não está definida em {p.variable}={sp.latex(a)}; o limite não altera o domínio da função.")
        if result in (sp.oo, -sp.oo, sp.zoo, sp.nan): alerts.append("O limite é infinito ou não finito; verifique a vizinhança e o domínio.")
    elif op in {"ode", "edo"}:
        y = sp.Function("y")(x)
        # The expression string uses y(x) in EDO mode; allow y and x then substitute function safely.
        raw = p.expression.replace("y'", "__DY__")
        raw = re.sub(r"\by\b", "y(x)", raw).replace("__DY__", "Derivative(y(x),x)")
        if "y" not in raw: raise MarshallError("EDO: use y e y' (ou Derivative(y,x)) na equação; forneça a condição inicial opcional.")
        # Accept derivative notation through explicit syntax by building a tiny whitelist parser path.
        if not re.fullmatch(r"[A-Za-z0-9_+*/^().,\-\s]+", raw): raise MarshallError("Notação de EDO inválida.")
        try:
            lhs = parse_expr(raw, local_dict={**SAFE_FUNCS, **SAFE_CONSTS, "x": x, "y": sp.Function("y"), "Derivative": sp.Derivative},
                global_dict={"Integer": sp.Integer,"Float":sp.Float,"Rational":sp.Rational,"Symbol":sp.Symbol,"Add":sp.Add,"Mul":sp.Mul,"Pow":sp.Pow,"Function":sp.Function,"Derivative":sp.Derivative}, transformations=standard_transformations + (convert_xor,))
            result = sp.dsolve(sp.Eq(lhs, 0), y)
            if p.initial:
                match = re.fullmatch(r"y\(([^)]+)\)\s*=\s*(.+)", p.initial.strip())
                if not match: raise MarshallError("Condição inicial deve ter formato y(ponto)=valor.")
                xi, yi = parse_safe(match.group(1), {p.variable}), parse_safe(match.group(2), {p.variable})
                result = sp.dsolve(sp.Eq(lhs, 0), y, ics={y.subs(x, xi): yi})
            candidate = result.rhs
            residual = sp.simplify(lhs.xreplace({y: candidate}))
            if residual != 0:
                alerts.append("A substituição simbólica não reduziu a EDO a resíduo zero; confira a solução.")
            else:
                steps.append("Verificação: substituição da solução na EDO produz resíduo 0.")
            if p.initial:
                check = sp.simplify(candidate.subs(x, xi) - yi)
                if check != 0: alerts.append("A condição inicial não foi satisfeita exatamente.")
                else: steps.append("Verificação: a condição inicial é satisfeita exatamente.")
            steps = ["Identificar a EDO e aplicar dsolve.", "Substituir a condição inicial, quando fornecida."] + steps
        except MarshallError: raise
        except Exception as exc: raise MarshallError(f"Falha ao resolver a EDO: {exc}") from exc
    else:
        raise MarshallError("Operação indisponível. Use simplify, factor, solve, derivative, integral, limit ou ode.")
    return op, result, steps, alerts


def solve_problem(problem: Problem) -> dict[str, Any]:
    mode = problem.mode.lower()
    if mode not in {"simples", "resumido", "avancado", "avançado", "guiado"}:
        raise MarshallError("Modo deve ser simples, resumido, avançado ou guiado.")
    if mode == "guiado":
        return {"operation": problem.operation.lower(), "mode": mode, "latex": None, "result": None,
                "steps": ["Identifique a operação e a variável.", "Qual regra ou teorema se aplica?"],
                "alerts": [], "verification": {"status": "not_verified"},
                "response": "Pista: identifique a estrutura e escolha uma regra. A resposta final não foi calculada nem incluída. "}
    op, result, steps, alerts = _math(problem)
    answer = sp.latex(result) if isinstance(result, (sp.Basic, list, tuple)) else str(result)
    verification = ""
    if op in {"integral", "integrar", "integrate"} and problem.lower is None:
        x = sp.Symbol(problem.variable, real=True)
        parsed = parse_safe(problem.expression, {problem.variable})
        verification = "Checagem: " + sp.latex(sp.simplify(sp.diff(result, x) - parsed)) + " = 0" if not result.has(sp.Integral) else "Checagem simbólica indisponível para a primitiva formal."
    if mode == "resumido":
        content = ["**Estratégia:** " + (steps[0] if steps else "Aplicar simplificação simbólica."), "**Resultado:** $$" + answer + "$$"]
    elif mode in {"avancado", "avançado"}:
        content = ["**Formulação:** operação `" + op + "` em `" + problem.variable + "`.", "**Justificativa:** " + " ".join(steps), "**Resultado exato:** $$" + answer + "$$"]
        if verification: content.append("**Verificação:** " + verification)
    else:
        content = ["**Intuição:** a operação transforma a expressão segundo regras matemáticas definidas.", "**Etapas:** " + " ".join(steps), "**Resultado:** $$" + answer + "$$"]
    if alerts: content.append("**Atenção:** " + " ".join(alerts))
    return {"operation": op, "mode": mode, "latex": answer, "steps": steps, "alerts": alerts, "verification": verification, "response": "\n\n".join(content)}

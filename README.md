<div align="center">
  <img src="assets/marshall-logo.png" alt="MARSHALL" width="680" />
  <h1>MARSHALL — precisão matemática, passo a passo</h1>
  <p>Um núcleo simbólico extensível para cálculo, álgebra e resolução matemática com domínio explícito e verificação.</p>
  <img src="assets/marshall-demo.gif" alt="Demonstração da interface MARSHALL" width="820" />
  <p><b>Exatidão primeiro. Hipóteses sempre visíveis.</b></p>
</div>

---

## Visão geral

MARSHALL organiza a resolução em etapas auditáveis: interpretação, análise de domínio, escolha do método, cálculo, verificação e explicação. A arquitetura foi pensada para crescer de operações algébricas para cálculo diferencial e integral, EDOs/EDPs, séries, transformadas e cálculo vetorial.

Este repositório contém um protótipo Python executável com SymPy. A entrada nesta versão é uma expressão matemática textual conservadora; o projeto não afirma interpretar linguagem natural ou LaTeX livre ainda.

## Demonstração

![Prévia do MARSHALL com resolução simbólica](assets/marshall-preview.png)

```console
$ marshall solve 'x^2 - 5*x + 6' --mode simples
**Intuição:** a operação transforma a expressão segundo regras matemáticas definidas.

**Etapas:** Resolver x^{2} - 5 x + 6 = 0 para x.

**Resultado:** $$\left[2, 3\right]$$
```

### Três casos de referência

| Caso | Entrada | Resultado esperado | Observação |
|---|---|---|---|
| Álgebra | Resolver `x² − 5x + 6 = 0` | `x = 2` ou `x = 3` | Raízes exatas |
| Limite e domínio | `limₓ→₀ sin(x)/x` | `1` | A expressão não está definida em `x=0`; o limite existe |
| EDO | `y' − y = 0`, `y(0)=2` | `y(x)=2eˣ` | A solução satisfaz equação e condição inicial |

## Modos de explicação

- **Simples:** intuição, etapas acessíveis e resultado.
- **Resumido:** estratégia, aplicação essencial e resposta.
- **Avançado:** formulação, justificativa, verificação e condições.
- **Guiado:** pistas socráticas sem revelar a resposta final.

Os templates completos e as regras de rigor estão em [`MARSHALL_SYSTEM_PROMPT.md`](MARSHALL_SYSTEM_PROMPT.md). A arquitetura e seus contratos estão em [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Começar localmente

Requer Python 3.10+.

```bash
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
python -m pip install -e .
```

```bash
marshall derivative 'sin(x)^2' --mode avancado
marshall integral 'x^2' --mode resumido
marshall limit 'sin(x)/x' --at 0 --mode avancado
marshall solve 'x^2 - 5*x + 6' --mode simples
marshall ode "y' - y" --initial 'y(0)=2' --mode avancado
```

A API Python também pode ser usada diretamente:

```python
from marshall import Problem, solve_problem

result = solve_problem(Problem(
    operation="limit",
    expression="sin(x)/x",
    point="0",
    mode="avancado",
))
print(result["response"])
print(result["alerts"])
```

## Operações no protótipo

`simplify`, `factor`, `solve`, `derivative`, `integral`, `limit` e `ode`. Use `--json` para receber resultado estruturado. Integrais definidas aceitam `--from` e `--to`; limites usam `--at`; EDOs podem receber `--initial 'y(0)=2'`.

## Estrutura

```text
src/marshall/       núcleo e CLI
MARSHALL_SYSTEM_PROMPT.md

docs/ARCHITECTURE.md
examples/cases.json
assets/              logo, prévia e GIF
```

## Projeto

Criado por [@allyxzs](https://github.com/allyxzs). O MARSHALL prioriza resultados rastreáveis: uma resposta simbólica é identificada como exata, hipóteses e singularidades aparecem junto da solução, e uma checagem só é declarada quando foi realmente executada.

# Arquitetura MARSHALL

## Manifesto

MARSHALL trata matemática como uma sequência auditável: primeiro define o problema, depois escolhe um método, resolve e tenta refutar o próprio resultado. A interface pode ser conversacional; o núcleo matemático deve continuar determinístico, testável e explícito sobre o que não sabe.

## Componentes

| Componente | Papel | Contrato |
|---|---|---|
| **Parse & Normalize** | Normalizar texto/LaTeX em AST tipada, capturar símbolos e hipóteses | Nunca inferir domínio silenciosamente; listar ambiguidades |
| **Domain Sentinel** | Domínios, singularidades, branches, unidades e condições | Anexar restrições como dados, não só prosa |
| **Router** | Classificar tarefa e escolher algoritmo/CAS/método numérico | Registrar estratégia e motivo |
| **Solver Engine** | Executar cálculo simbólico ou numérico | Retornar expressão exata, aproximação separada, metadados de precisão |
| **Verifier** | Diferenciação, substituição, resíduos, testes numéricos e unidades | “Verificado” somente para checagem realmente executada |
| **Explainer** | Renderizar Simples, Resumido, Avançado ou Guiado | Não alterar o resultado do solver |

## Fluxo de dados

```mermaid
flowchart TD
  A[Entrada: texto / LaTeX] --> B[Parser + normalização]
  B --> C[Sentinela de domínio]
  C --> D[Classificador + roteador]
  D --> E[Solver simbólico / numérico]
  E --> F[Verificador independente]
  F --> G[Explainer: 4 modos]
  G --> H[Resposta LaTeX + hipóteses + alertas]
```

## Envelope interno proposto

```json
{
  "task": {"operation":"integral", "expression":"1/sqrt(x)", "variables":["x"]},
  "assumptions": {"domain":"real", "interval":[0,1], "units":null},
  "route": {"engine":"sympy", "method":"improper_integral", "exact":true},
  "result": {"exact":"2", "approximation":null},
  "verification": {"status":"checked", "method":"CAS + endpoint analysis"},
  "conditions": ["integrand singular at x=0", "improper integral converges"],
  "render_mode":"avancado"
}
```

## Limites deste protótipo

Esta versão é um núcleo simbólico, não um agente LLM e não interpreta prosa/LaTeX irrestrito. A entrada suportada é uma expressão textual conservadora. O roteador cobre operações elementares, limites e uma classe ampla de EDOs por SymPy. EDPs, transformadas, vetores, unidades físicas e aritmética intervalar são pontos de extensão; devem receber parsers/solvers especializados e verificadores próprios antes de alegar suporte.

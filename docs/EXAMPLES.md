# Casos completos de demonstração

Os exemplos abaixo são os contratos de comportamento do protótipo. Os resultados exatos foram obtidos pelo núcleo SymPy; as notas de domínio são emitidas pelo MARSHALL.

## 1. Álgebra — equação quadrática

**Entrada:** resolver $x^2-5x+6=0$, com $x\in\mathbb R$.

**MODO SIMPLES**

- **Ideia:** procurar dois números cujo produto seja $6$ e cuja soma seja $5$.
- **Fatoração:** $x^2-5x+6=(x-2)(x-3)$.
- **Produto nulo:** $x-2=0$ ou $x-3=0$.
- **Resultado exato:** $$x\in\{2,3\}.$$
- **Condições:** raízes reais e exatas; nenhuma restrição adicional.

## 2. Limite clássico — ponto fora do domínio

**Entrada:** $\lim_{x\to0}\frac{\sin x}{x}$, com $x\in\mathbb R$.

**MODO AVANÇADO**

- **Formulação:** a função $f(x)=\sin(x)/x$ não está definida em $x=0$.
- **Método:** limite trigonométrico fundamental, válido com ângulos em radianos.
- **Cálculo:** $$\lim_{x\to0}\frac{\sin x}{x}=1.$$
- **Verificação:** pelo equivalente $\sin x\sim x$ quando $x\to0$.
- **Resultado:** o limite existe e vale $1$, embora isso não defina $f(0)$.
- **Alerta do MARSHALL:** “A expressão original não está definida em x=0; o limite não altera o domínio da função.”

## 3. EDO — problema de valor inicial

**Entrada:** $y'-y=0$, $y(0)=2$.

**MODO AVANÇADO**

- **Formulação:** EDO linear homogênea de primeira ordem em $y(x)$.
- **Método:** $y'=y$, logo $dy/y=dx$ para $y\ne0$; integrando, $\ln|y|=x+C$, portanto $y=Ce^x$. A condição inicial fixa $C=2$.
- **Solução exata:** $$y(x)=2e^x.$$
- **Verificação:** $y'-y=2e^x-2e^x=0$ e $y(0)=2e^0=2$.
- **Condições:** válida para todo $x\in\mathbb R$.

Reproduza pela CLI:

```bash
marshall solve 'x^2 - 5*x + 6' --mode simples
marshall limit 'sin(x)/x' --at 0 --mode avancado
marshall ode "y' - y" --initial 'y(0)=2' --mode avancado
```

from __future__ import annotations
import ast, json, math, os, sqlite3, time, uuid
from pathlib import Path
from typing import Literal
import sympy as sp
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

DB = Path(os.environ.get('MARSHALL_DB', Path.home()/'.marshall'/'workspace.sqlite3'))
DB.parent.mkdir(parents=True, exist_ok=True)
app = FastAPI(title='MARSHALL Mathematical Workspace', version='0.2.0')
app.add_middleware(CORSMiddleware, allow_origins=['http://localhost:5173','http://127.0.0.1:5173'], allow_methods=['GET','POST','DELETE'], allow_headers=['Content-Type'])
FUNCS={'sin':sp.sin,'cos':sp.cos,'tan':sp.tan,'exp':sp.exp,'log':sp.log,'sqrt':sp.sqrt,'abs':sp.Abs,'asin':sp.asin,'acos':sp.acos,'atan':sp.atan}
CONSTS={'pi':sp.pi,'E':sp.E}

def parse_expr_safe(src:str, vars:set[str]):
    if len(src)>300: raise ValueError('Expression is longer than 300 characters.')
    try: tree=ast.parse(src.replace('^','**'), mode='eval')
    except SyntaxError as e: raise ValueError(f'Syntax error at column {e.offset or 1}.')
    count=0
    def conv(n):
        nonlocal count
        count+=1
        if count>120: raise ValueError('Expression exceeds the complexity limit.')
        if isinstance(n,ast.Constant) and isinstance(n.value,(int,float)): return sp.Integer(n.value) if isinstance(n.value,int) else sp.Float(n.value)
        if isinstance(n,ast.Name):
            if n.id in vars:return sp.Symbol(n.id,real=True)
            if n.id in CONSTS:return CONSTS[n.id]
            raise ValueError(f'Unknown symbol: {n.id}. Declare variables explicitly.')
        if isinstance(n,ast.BinOp) and type(n.op) in (ast.Add,ast.Sub,ast.Mult,ast.Div,ast.Pow):
            a,b=conv(n.left),conv(n.right)
            if isinstance(n.op,ast.Add):return a+b
            if isinstance(n.op,ast.Sub):return a-b
            if isinstance(n.op,ast.Mult):return a*b
            if isinstance(n.op,ast.Div):return a/b
            if b.is_number and b.is_real and abs(float(b))>100: raise ValueError('Exponent magnitude is limited to 100.')
            return a**b
        if isinstance(n,ast.UnaryOp) and isinstance(n.op,(ast.UAdd,ast.USub)):return conv(n.operand)*( -1 if isinstance(n.op,ast.USub) else 1)
        if isinstance(n,ast.Call) and isinstance(n.func,ast.Name) and n.func.id in FUNCS and not n.keywords and len(n.args)==1:return FUNCS[n.func.id](conv(n.args[0]))
        raise ValueError('Only arithmetic operators, declared variables, constants and listed single-argument functions are supported.')
    return conv(tree.body)

class Request(BaseModel):
    expression:str=Field(min_length=1,max_length=300)
    operation:Literal['solve','derivative','integral','limit','simplify','factor','plot','ode']='simplify'
    variable:str=Field(default='x',pattern=r'^[a-zA-Z][a-zA-Z0-9_]{0,15}$')
    mode:Literal['simples','resumido','avancado','guiado']='resumido'
    point:str|None=None; lower:str|None=None; upper:str|None=None; initial:str|None=None

class Preferences(BaseModel): theme:str='Marshall Dark'; density:str='comfortable'; font_size:int=16; math_size:int=22; animations:bool=True; language:str='en'

def db():
 c=sqlite3.connect(DB); c.row_factory=sqlite3.Row
 c.execute('CREATE TABLE IF NOT EXISTS calculations(id TEXT PRIMARY KEY, expression TEXT, operation TEXT, mode TEXT, result TEXT, created REAL, favorite INTEGER DEFAULT 0)')
 c.execute('CREATE TABLE IF NOT EXISTS preferences(key TEXT PRIMARY KEY, value TEXT)'); return c

@app.get('/api/health')
def health():return {'status':'ok','version':'0.2.0','engine':'sympy','database':'sqlite'}

@app.post('/api/solve')
def solve(r:Request):
 try:
  x=sp.Symbol(r.variable,real=True); y=sp.Function('y')(x); alerts=[]; steps=[]
  if r.operation=='ode':
   raise ValueError('EDO web parsing is not enabled yet. Use the preserved Python API/CLI.')
  expr=parse_expr_safe(r.expression,{r.variable})
  if r.operation=='solve': result=sp.solve(sp.Eq(expr,0),x); steps=['Solve the normalized equation for '+r.variable+'.']
  elif r.operation=='derivative': result=sp.diff(expr,x); steps=['Differentiate symbolically using SymPy.']
  elif r.operation=='integral':
   if r.lower is not None and r.upper is not None:
    a=parse_expr_safe(r.lower,{r.variable}); b=parse_expr_safe(r.upper,{r.variable}); result=sp.integrate(expr,(x,a,b)); steps=['Evaluate the definite integral.']
    for pt in (a,b):
     if expr.subs(x,pt) in (sp.zoo,sp.nan,sp.oo,-sp.oo): alerts.append('Endpoint singularity detected; this is an improper integral.')
   else: result=sp.integrate(expr,x); steps=['Find a symbolic antiderivative.']
  elif r.operation=='limit':
   if r.point is None: raise ValueError('A limit point is required.')
   pt=parse_expr_safe(r.point,{r.variable}); result=sp.limit(expr,x,pt); steps=['Compute the two-sided limit.']
   if expr.subs(x,pt) in (sp.zoo,sp.nan,sp.oo,-sp.oo): alerts.append(f'Original expression is undefined at {r.variable}={sp.latex(pt)}; the limit does not add that point to its domain.')
  elif r.operation=='factor':result=sp.factor(expr);steps=['Factor the expression.']
  elif r.operation=='plot':result=expr;steps=['Sample the expression over the selected plotting window.']
  else:result=sp.simplify(expr);steps=['Simplify symbolically.']
  exact=sp.latex(result)
  if r.mode=='guiado':
   payload={'id':str(uuid.uuid4()),'operation':r.operation,'mode':r.mode,'expression':r.expression,'steps':['Identify the operation and variable.','Choose a relevant rule.'],'latex':None,'result':None,'verification':{'status':'not_verified'},'alerts':alerts,'created':time.time()}
  else:
   status='inconclusive'; verify='No independent verification was performed.'
   if r.operation=='derivative':status='partially_verified';verify='Symbolic derivative returned by SymPy; independent proof steps are not generated.'
   if r.operation=='integral' and r.lower is None and not result.has(sp.Integral):
    residual=sp.simplify(sp.diff(result,x)-expr)
    status='verified' if residual==0 else 'verification_failed';verify=f'Antiderivative residual: {sp.latex(residual)}.'
   payload={'id':str(uuid.uuid4()),'operation':r.operation,'mode':r.mode,'expression':r.expression,'normalized':sp.latex(expr),'steps':steps,'latex':exact,'result':str(result),'verification':{'status':status,'detail':verify},'alerts':alerts,'created':time.time()}
  c=db();c.execute('INSERT INTO calculations VALUES(?,?,?,?,?,?,0)',(payload['id'],r.expression,r.operation,r.mode,payload['latex'] or '',payload['created']));c.commit();c.close();return payload
 except (ValueError,TypeError,sp.SympifyError) as e: raise HTTPException(422,detail={'code':'invalid_math_input','message':str(e)})
 except Exception as e: raise HTTPException(422,detail={'code':'calculation_inconclusive','message':f'CAS could not resolve this input: {type(e).__name__}'})

@app.get('/api/history')
def history(q:str=''):
 c=db(); rows=c.execute('SELECT * FROM calculations WHERE expression LIKE ? ORDER BY created DESC LIMIT 100',('%'+q+'%',)).fetchall();c.close();return [dict(x) for x in rows]
@app.delete('/api/history/{item_id}')
def delete(item_id:str):
 c=db();c.execute('DELETE FROM calculations WHERE id=?',(item_id,));c.commit();c.close();return {'deleted':True}
@app.post('/api/history/{item_id}/favorite')
def favorite(item_id:str):
 c=db();c.execute('UPDATE calculations SET favorite=1-favorite WHERE id=?',(item_id,));c.commit();c.close();return {'updated':True}
@app.get('/api/preferences')
def getprefs():
 c=db(); rows=c.execute('SELECT key,value FROM preferences').fetchall();c.close();return {r['key']:json.loads(r['value']) for r in rows}
@app.post('/api/preferences')
def setprefs(p:Preferences):
 c=db();
 for k,v in p.model_dump().items():c.execute('INSERT INTO preferences VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value',(k,json.dumps(v)))
 c.commit();c.close();return p.model_dump()

class GraphRequest(BaseModel):
    expression:str=Field(min_length=1,max_length=300)
    variable:str=Field(default='x',pattern=r'^[a-zA-Z][a-zA-Z0-9_]{0,15}$')
    start:float=-10; end:float=10; samples:int=Field(default=241,ge=20,le=1000)

@app.post('/api/graph')
def graph(r:GraphRequest):
    if not math.isfinite(r.start) or not math.isfinite(r.end) or r.start>=r.end: raise HTTPException(422,detail={'code':'invalid_range','message':'Graph interval must be finite and increasing.'})
    try:
        x=sp.Symbol(r.variable,real=True); expr=parse_expr_safe(r.expression,{r.variable}); points=[]
        for i in range(r.samples):
            xv=r.start+(r.end-r.start)*i/(r.samples-1)
            try:
                yv=complex(expr.subs(x,xv).evalf(15))
                points.append([xv,float(yv.real)] if abs(yv.imag)<1e-10 and math.isfinite(yv.real) and abs(yv.real)<1e8 else [xv,None])
            except Exception: points.append([xv,None])
        return {'points':points,'method':'SymPy substitution sampling','discontinuities_are_gaps':True}
    except ValueError as e: raise HTTPException(422,detail={'code':'invalid_expression','message':str(e)})

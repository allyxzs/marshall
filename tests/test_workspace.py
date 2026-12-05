import os, tempfile, unittest
from fastapi.testclient import TestClient
os.environ['MARSHALL_DB']=os.path.join(tempfile.gettempdir(),'marshall-tests.sqlite3')
from marshall_api.main import app, parse_expr_safe
from marshall import Problem, solve_problem
client=TestClient(app)
class WorkspaceTests(unittest.TestCase):
 def test_original_three_cases(self):
  a=client.post('/api/solve',json={'expression':'x^2-5*x+6','operation':'solve'})
  self.assertEqual(a.status_code,200); self.assertEqual(set(a.json()['result'].strip('[]').replace(' ','').split(',')),{'2','3'})
  b=client.post('/api/solve',json={'expression':'sin(x)/x','operation':'limit','point':'0'})
  self.assertEqual(b.json()['result'],'1'); self.assertTrue(b.json()['alerts'])
  c=solve_problem(Problem('ode',"y' - y",initial='y(0)=2',mode='avancado'))
  self.assertIn('2 e^{x}',c['latex']);self.assertTrue(any('resíduo 0' in s for s in c['steps']))
 def test_guiado_does_not_leak(self):
  data=client.post('/api/solve',json={'expression':'x^2-5*x+6','operation':'solve','mode':'guiado'}).json()
  self.assertIsNone(data['latex']);self.assertIsNone(data['result'])
  result=solve_problem(Problem('solve','x^2-5*x+6',mode='guiado'))
  self.assertIsNone(result['latex']);self.assertNotIn('2',str(result))
 def test_safe_parser_rejects_python(self):
  for s in ["__import__('os')","open('x')",'x.__class__','2**100000000']:
   with self.assertRaises((ValueError,TypeError)):parse_expr_safe(s,{'x'})
 def test_primitive_verification_and_history(self):
  data=client.post('/api/solve',json={'expression':'x^2','operation':'integral'}).json()
  self.assertEqual(data['verification']['status'],'verified')
  self.assertTrue(client.get('/api/history').json())
 def test_graph_breaks_nonfinite_as_gaps(self):
  data=client.post('/api/graph',json={'expression':'1/x','samples':21}).json()
  self.assertTrue(data['discontinuities_are_gaps']);self.assertTrue(any(p[1] is None for p in data['points']))
if __name__=='__main__':unittest.main()

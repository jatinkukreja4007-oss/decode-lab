import test from 'node:test'
import assert from 'node:assert/strict'
import {trace} from '../src/engine/index.ts'
import {lessons} from '../scripts/validate.mjs'
test('recompute the 39 launch dry runs from operations and arithmetic',()=>{
  const steps=(id,x)=>trace(id,x).steps
  const end=(id,x)=>steps(id,x).at(-1).state
  const result=(id,x)=>end(id,x).result
  const array=(id,x,op)=>'['+steps(id,x).find(s=>s.operation===op).state.values.join(', ')+']'
  const edges='4;0-1,0-2,1-3;0'
  const actual={
    'growth-1':Math.floor(Math.log2(16))+1,'growth-3':result('growth','3;branching'),
    'digits-1':result('digits','-120'),'digits-3':[1001,-121,10].find(x=>end('digits',String(x)).map.Palindrome==='yes'),
    'gcd-1':result('gcd','54;24'),'gcd-3':result('gcd','0;-9'),
    'divisors-1':end('divisors','16').values.length,
    'arrays-1':steps('arrays','6,-2,5,7')[2].variables.sum,
    'linear-1':result('linear','8,4,8;8'),
    'binary-1':steps('binary','1,3,5,7,9;7').filter(s=>s.operation==='Compare').map(s=>s.variables.mid).join(' then '),
    'bubble-1':array('bubble','4,1,3,2','Pass'),'selection-1':array('selection','7,4,5,1','Swap'),
    'insertion-1':steps('insertion','1,4,7,2').filter(s=>s.operation==='Shift').length,
    'merge-1':steps('merge','1,4,2,3').filter(s=>s.operation==='Merge').at(-2).explanation.includes('right run')?'Right':'Left',
    'recursion-1':result('recursion','4;after'),'recursion-3':result('recursion','0;before'),
    'factorial-1':result('factorial','4'),'factorial-3':steps('factorial','5').find(s=>s.operation==='Pop'&&s.variables.n===4).variables.value,
    'fibonacci-1':result('fibonacci','5'),'fibonacci-3':steps('fibonacci','4').filter(s=>s.operation==='Push'&&s.variables.n===2).length,
    'subsets-1':steps('subsets','3').filter(s=>s.operation==='Emit').length,
    'subsets-3':arrayAt(steps('subsets','2').filter(s=>s.operation==='Emit')[1]),
    'frequency-1':end('frequency','-1,0,-1,-1').map[-1],
    'two-sum-1':result('two-sum','3,3;6'),
    'stack-1':JSON.parse(result('stack','2,9,out'))[0],'stack-3':result('stack','out,4,1,out,out'),
    'queue-1':JSON.parse(result('queue','2,9,out'))[0],'queue-3':result('queue','3,6,out,1,out'),
    'linked-1':result('linked','4,8;1;6'),
    'tree-1':result('tree','5,7,2'),'tree-3':2*2+2,
    'bfs-1':result('bfs',edges),'dfs-1':result('dfs',edges),
    'pandas-1':result('pandas','iloc;1'),'pandas-3':result('pandas','iloc;-1'),
    'numpy-1':result('numpy','4,8,12,16,20;1;4'),'numpy-2':result('numpy','3,6,9,12;index;-2'),
    'sql-1':result('sql','9,9,6,2'),'sql-2':result('sql','5,5')
  }
  function arrayAt(s){return '['+s.state.values.join(', ')+']'}
  const all=lessons.flatMap(l=>l.questions)
  for(const [id,value] of Object.entries(actual))
    assert.equal(all.find(q=>q.id===id).answer,String(value),id)
})

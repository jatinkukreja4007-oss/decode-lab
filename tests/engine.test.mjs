import test from 'node:test'
import assert from 'node:assert/strict'
import {trace,Player} from '../src/engine/index.ts'
import {lessons,validateAll} from '../scripts/validate.mjs'
const run=(id,input)=>trace(id,input).steps.at(-1).state.result
const final=(id,input)=>trace(id,input).steps.at(-1).state
const cases={
  digits:[['0','0'],['-120','-21'],['-2147483648','0'],['2147483647','0'],['1463847412','2147483641']],
  gcd:[['0;0','0'],['-32;0','32'],['-9;-12','3'],['7;17','1']],
  divisors:[['1','[1]'],['2','[1, 2]'],['9','[1, 9, 3]']],
  growth:[['8;sequential','16'],['0;halving','0'],['8;halving','4'],['4;nested','16'],['0;branching','1'],['8;branching','256']],
  arrays:[['','0'],['1,-1,0','0'],['5,5,-2','8']],
  recursion:[['3;before','[3, 2, 1]'],['3;after','[1, 2, 3]'],['0;after','[]']],
  factorial:[['0','1'],['1','1'],['10','3628800']],
  fibonacci:[['0','0'],['1','1'],['7','13']],
  subsets:[['0','[]'],['2','[] [2] [1] [1, 2]']],
  linear:[[';3','-1'],['-1,4,4;4','1'],['3;4','-1']],
  binary:[[';2','-1'],['-9,1,5;-9','0'],['4,4,4;4','1'],['2,7;7','1'],['1,3,5;4','-1']],
  frequency:[['','{}'],['-1,2,-1','{"2":1,"-1":2}']],
  'two-sum':[['3,3;6','[0, 1]'],['4;8','[]'],[';0','[]'],['-2,5,3;1','[0, 2]'],['2,2,3;5','[0, 2]']],
  stack:[['out','[]'],['7,6,out,out,out','[6, 7]']],
  queue:[['out','[]'],['7,6,out,out,out','[7, 6]']],
  linked:[[';0;2','[2]'],['2,4;1;3','[2, 3, 4]'],['1;0;1','[1, 1]'],['1;1;-3','[1, -3]']],
  tree:[['','[]'],['2,6,3','[6, 2, 3]']],
  bfs:[['1;;0','[0]'],['5;0-1,0-2,1-3,2-3;0','[0, 1, 2, 3]']],
  dfs:[['1;;0','[0]'],['5;0-1,0-2,1-3,2-3;0','[0, 1, 3, 2]']],
  pandas:[['loc;A','12'],['iloc;1','30'],['iloc;-1','42']],
  numpy:[['1,2,3;index;-1','3'],['1,2,3;-3;-1','[1, 2]'],['1,2;2;1','[]'],[';0;5','[]']],
  sql:[['','NULL'],['7','NULL'],['5,5','NULL'],['6,6,5,5','5'],['1,0,-1','0']]
}
for(const [id,pairs] of Object.entries(cases))test(id+' edge cases',()=>{
  for(const [input,expected] of pairs)assert.equal(run(id,input),expected,input)
})
for(const id of ['bubble','insertion','merge','selection'])test(id+' all small arrays',()=>{
  const enumerate=a=>{
    const result=final(id,a.join(','))
    assert.deepEqual(result.values,[...a].sort((x,y)=>x-y))
    if(a.length<5)for(const v of [-1,0,1])enumerate([...a,v])
  }
  enumerate([])
  assert.equal(run(id,'9,8,7,6,5,4,3,2,1,0,-1,-2'),'[-2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9]')
})
test('reject invalid, unsafe and excessive inputs',()=>{
  for(const [id,raw] of [['digits','2147483648'],['gcd',';5'],['binary','3,1;1'],['linear','3;2;1'],['growth','9;nested'],['growth','4;random'],['factorial','-1'],['divisors','0'],['fibonacci','8'],['linked','1;2;1'],['binary','1.5;3'],['arrays','0,'.repeat(15)],['stack','2,pop'],['queue','null'],['pandas','loc;B'],['numpy','1,2;index;2'],['dfs','3;0-3;0'],['bfs','2;0-1,1-0;1'],['oops','1'],['sql','<img>'],['arrays','x'.repeat(161)]]){
    assert.throws(()=>trace(id,raw),id)
  }
})
test('immutable reproducible frames, valid code lines, no invalid focus or dangling pointers',()=>{
  validateAll()
  for(const l of lessons)for(const seed of l.presets){
    const tape=trace(l.lab,seed)
    assert.deepEqual(tape,trace(l.lab,seed))
    assert.equal(tape.version,1)
    for(const s of tape.steps){
      assert(Object.isFrozen(s.state.values))
      assert(s.state.focus.every(i=>Number.isInteger(i)&&i>=0&&i<s.state.values.length),l.slug)
      for(const [a,b] of s.state.links)assert(a>=0&&b>=0&&a<s.state.values.length&&b<s.state.values.length)
      assert.equal(new Set(s.state.visited).size,s.state.visited.length)
      assert(s.operation&&s.explanation)
    }
    assert.deepEqual(tape.steps.at(-1).state.stack,[])
  }
})
test('stack order, frame counts, prime and palindrome flags',()=>{
  const frames=trace('recursion','3;after').steps
  assert.deepEqual(frames.filter(s=>s.operation==='Pop').map(s=>s.state.stack.length),[3,2,1,0])
  assert.equal(trace('fibonacci','4').steps.filter(s=>s.operation==='Push'&&s.variables.n===2).length,2)
  assert.equal(final('digits','1221').map.Palindrome,'yes')
  assert.equal(final('digits','-121').map.Palindrome,'no')
  assert.equal(final('divisors','1').map.Prime,'no')
  assert.equal(final('divisors','2').map.Prime,'yes')
})
test('player seek, clamp, pause, reset, speed, timer and finish',async()=>{
  const player=new Player(trace('linear','2,5;5'))
  player.previous();assert.equal(player.index,0)
  player.next();assert.equal(player.index,1)
  player.seek(50);assert.equal(player.index,player.last)
  player.reset();player.speed(4);player.play();assert(player.playing)
  player.pause();assert(!player.playing)
  assert.throws(()=>player.speed(-1));assert.throws(()=>player.seek(NaN))
  player.play()
  for(let i=0;i<30&&player.playing;i++)await new Promise(r=>setTimeout(r,50))
  assert(!player.playing);assert.equal(player.current.state.result,'1')
  player.dispose()
})

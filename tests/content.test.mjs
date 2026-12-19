import test from 'node:test'
import assert from 'node:assert/strict'
import {lessons,validateAll} from '../scripts/validate.mjs'
import {fresh,stats,dateKey,dailyIndex,parseProgress} from '../src/app/progress.ts'
import {readFileSync} from 'node:fs'
test('bank schema, answer keys, types and downloads',()=>{
  validateAll()
  const qs=lessons.flatMap(l=>l.questions)
  assert(lessons.length>=18&&qs.length>=60)
  assert(qs.filter(q=>q.type==='Predict').length>=20)
  assert(qs.filter(q=>q.type==='Complexity').length>=10)
  assert(lessons.filter(l=>l.pdf).length>=4)
  for(const l of lessons){
    if(l.pdf)assert.equal(readFileSync('public/sheets/'+l.pdf).subarray(0,5).toString(),'%PDF-')
    for(const q of l.questions){
      assert.equal(q.options.filter(k=>k===q.answer).length,1)
      assert(q.rationale.length>24&&q.prompt.length>12)
    }
  }
})
test('local calendar across years, daily challenge stability, streak grace and retry accuracy',()=>{
  const d=new Date(2026,0,1,1,30)
  assert.equal(dateKey(-1,d),'2025-12-31')
  assert.equal(dailyIndex(78,d),dailyIndex(78,new Date(2026,0,1,23,30)))
  const p=fresh()
  p.activity={'2025-12-31':2,'2025-12-30':1}
  assert.equal(stats(p,d).streak,2)
  assert.equal(stats(p,d).accuracy,null)
  p.activity['2026-01-01']=1
  p.attempts.push({id:'a',correct:false,date:dateKey(0,d)})
  assert(stats(p,d).review.has('a'))
  p.attempts.push({id:'a',correct:true,date:dateKey(0,d)})
  const s=stats(p,d)
  assert.equal(s.review.size,0);assert.equal(s.solved.size,1)
  assert.equal(s.accuracy,50);assert.equal(s.streak,3)
  assert.deepEqual(parseProgress(JSON.stringify(p),[],['a']),p)
})
test('import rejects unknown schema, slugs, dates and forged results',()=>{
  for(const extra of [{version:2},{saved:['bogus']},{done:['a','a']},{theme:'oops'},{activity:{'2026-02-31':1}},{attempts:[{id:'a',correct:'true',date:'2026-01-01'}]}]){
    assert.throws(()=>parseProgress(JSON.stringify({...fresh(),...extra}),['a'],['a']))
  }
})

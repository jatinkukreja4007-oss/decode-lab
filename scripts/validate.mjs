import {readdirSync, readFileSync, existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import {trace} from '../src/engine/index.ts'
export const files=readdirSync('src/content').filter(f=>f.endsWith('.json')).sort()
export const lessons=files.map(f=>JSON.parse(readFileSync('src/content/'+f,'utf8')))
const unique=new Set()
const string=x=>typeof x==='string'&&x.trim().length>0
function slug(s){
  assert.match(s,/^[a-z][a-z0-9-]*$/)
  assert(!unique.has(s),'Duplicate '+s)
  unique.add(s)
}
export function validate(l){
  slug(l.slug)
  for(const field of ['title','track','outcome','intuition','complexity','pitfalls','code','format','lab','source'])
    assert(string(l[field]),l.slug+' needs '+field)
  assert(['Java','SQL','Python'].includes(l.language))
  assert(['Beginner','Intermediate'].includes(l.difficulty))
  assert(Number.isInteger(l.minutes)&&l.minutes>0)
  assert(l.prerequisites.every(p=>lessons.some(k=>k.slug===p)&&unique.has(p)&&p!==l.slug),'Prerequisites must appear earlier')
  assert(l.steps.length>=3 && l.steps.every(string))
  assert(l.presets.length>=2 && l.presets[0]===l.example)
  if(l.reel) assert.match(l.reel,/^https:\/\/(www\.)?instagram\.com\/reel\/[\w-]+\/?$/)
  if(l.pdf) assert(/^[\w-]+\.pdf$/.test(l.pdf)&&existsSync('public/sheets/'+l.pdf))
  for(const input of l.presets){
    const t=trace(l.lab,input)
    assert(t.steps.length && t.steps.every(s=>s.line>=1&&s.line<=l.code.split('\n').length && string(s.explanation)),l.slug+' code lines')
    if(input===l.example)assert.equal(t.steps.at(-1).state.result,l.expected,l.slug)
  }
  assert(l.questions.length)
  for(const q of l.questions){
    slug(q.id)
    assert(['Predict','Complexity','Concept','Implement'].includes(q.type))
    assert(['Beginner','Intermediate'].includes(q.difficulty))
    assert(string(q.prompt)&&string(q.rationale)&&q.hints.length===2&&q.hints.every(string))
    assert(q.options.length>=2&&q.options.every(string)&&new Set(q.options).size===q.options.length&&q.options.includes(q.answer),q.id)
  }
}
export function validateAll(){
  unique.clear()
  lessons.forEach(validate)
  const bank=lessons.flatMap(l=>l.questions)
  console.log(lessons.length,'lessons,',bank.length,'questions,',bank.filter(q=>q.type==='Predict').length,'predictions,',bank.filter(q=>q.type==='Complexity').length,'complexity')
}
if(import.meta.main)validateAll()

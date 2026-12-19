import {mkdirSync,writeFileSync} from 'node:fs'
import {lessons} from './validate.mjs'
const slug=process.argv[2]
if(!/^[a-z][a-z0-9-]+$/.test(slug||'')||lessons.some(l=>l.slug===slug))throw Error('Choose a new lowercase hyphenated slug.')
const base=lessons.find(l=>l.slug==='arrays')
const draft={...base,slug,title:'',outcome:'',intuition:'',steps:['','',''],pitfalls:'',complexity:'',
  questions:[{id:slug+'-1',type:'Predict',difficulty:'Beginner',prompt:'',options:['','',''],answer:'',hints:['',''],rationale:''}]}
mkdirSync('drafts',{recursive:true})
const path='drafts/'+String(lessons.length+1).padStart(2,'0')+'-'+slug+'.json'
writeFileSync(path,JSON.stringify(draft,null,2)+'\n',{flag:'wx'})
console.log(path,'uses the arrays lab as a working example. See docs/CONTENT.md before moving the finished file to src/content.')

import {readdirSync,readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const list=[]
for(const dir of ['src','scripts','tests','examples','public']){
  for(const f of readdirSync(dir,{recursive:true})){
    if(!/\.(ts|js|cjs|mjs|json|html|svg|css|py)$/.test(f))continue
    const path=join(dir,f)
    const text=readFileSync(path,'utf8')
    list.push(path)
    if(/\.(m?js|cjs|ts)$/.test(f))execFileSync(process.execPath,['--check',path])
    if(f.endsWith('.json'))JSON.parse(text)
    assert(!/^(<{7}|>{7})/m.test(text),path+' conflict marker')
    assert(!/[ \t]+$/m.test(text),path+' trailing whitespace')
    assert(!/(?:sk-[A-Za-z0-9_-]{30,}|gh[pousr]_[A-Za-z0-9]{30,}|-----BEGIN [A-Z ]+PRIVATE KEY-----)/.test(text),path+' possible secret')
    if(dir==='src'){
      assert(!/\beval\s*\(|\bnew Function\b|document\.write\s*\(|\bdebugger\b|\bfetch\s*\(|\bXMLHttpRequest\b/.test(text),path+' unsafe or remote operation')
      assert(!/(?:src=("|')|url\(["']?)https?:/i.test(text),path+' external asset')
    }
  }
}
assert.deepEqual(Object.keys(JSON.parse(readFileSync('package-lock.json','utf8')).packages),[''])
console.log('PASS syntax, whitespace, conflict markers, common secret signatures, runtime remote/code execution guards and dependency policy across',list.length,'files')

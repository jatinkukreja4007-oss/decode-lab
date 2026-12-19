import {lessons} from './validate.mjs'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
const path=mkdtempSync(join(tmpdir(),'decode-java-'))
const samples=lessons.filter(l=>l.language==='Java')
const tests=samples.map((l,i)=>{
  if(!l.java)throw Error('Missing Java test for '+l.slug)
  return `static class T${i} {
${l.code}
  static void test(){
    String got=String.valueOf(${l.java[0]});
    if (!got.equals(${JSON.stringify(l.java[1])})) throw new AssertionError("${l.slug} "+got);
    System.out.println("PASS ${l.slug}  "+got);
  }
}`
})
const file=join(path,'Examples.java')
try{
  writeFileSync(file,`import java.util.*;
class Examples {
${tests.join('\n')}
public static void main(String[] args){
${tests.map((_,i)=>'T'+i+'.test();').join('\n')}
}
}`)
  execFileSync('java',[file],{stdio:'inherit'})
}finally{rmSync(path,{recursive:true,force:true})}

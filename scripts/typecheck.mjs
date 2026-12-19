// Include every JSON lesson in strict checking without a runtime type dependency.
import {lessons} from './validate.mjs'
import {writeFileSync,rmSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
const file='src/content/generated-check.ts'
writeFileSync(file,`import type { Lesson } from './model.ts'
export const data: Lesson[] = ${JSON.stringify(lessons,null,2)}\n`,{flag:'wx'})
try{
  const result=spawnSync('tsc',['--noEmit'],{stdio:'inherit',shell:process.platform==='win32'})
  if(result.error)console.error('TypeScript compiler unavailable. Install the optional QA tools described in README.md.')
  process.exitCode=result.status??1
}finally{rmSync(file,{force:true})}

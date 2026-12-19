import {cpSync,mkdirSync,rmSync,readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
import {join,dirname,normalize} from 'node:path/posix'
import {validateAll,lessons} from './validate.mjs'

validateAll()
const read=f=>readFileSync(f,'utf8')
const out=(f,v)=>{mkdirSync(dirname('dist/'+f),{recursive:true});writeFileSync('dist/'+f,v)}
rmSync('dist',{recursive:true,force:true})
cpSync('public','dist',{recursive:true})
const notices=['LICENSE','NOTICE','src/assets/LUCIDE-LICENSE.txt',...['dm-mono','dm-sans','space-grotesk'].map(f=>'src/assets/fonts/'+f+'-OFL.txt')].map(read).join('\n')
out('NOTICE.txt',notices)
cpSync('src/assets','dist/assets',{recursive:true})
cpSync('src/app','dist/app',{recursive:true,filter:f=>!f.endsWith('.ts')})
cpSync('src/components','dist/components',{recursive:true})
for(const file of ['engine/index','app/progress']){
  out(file+'.js',stripTypeScriptTypes(read('src/'+file+'.ts')))
}
out('catalog.js','export const lessons = '+JSON.stringify(lessons)+'\n')
let html=read('src/index.html')
const css=read('src/style.css')
if(process.env.PUBLIC_URL){
  const url=new URL(process.env.PUBLIC_URL)
  if(url.protocol!=='https:'||url.search||url.hash||url.username||url.password||!url.pathname.endsWith('/'))throw Error('Use an HTTPS base ending in /')
  const base=url.href.replaceAll('&','&amp;')
  html=html.replace('./social.png',base+'social.png').replace('</head>',`<link rel="canonical" href="${base}">\n</head>`)
  out('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${base}</loc></url></urlset>`)
}
out('index.html',html)
out('style.css',css)

// Offline edition. Link only this project's named exports, never user input or arbitrary code.
const order=['assets/icons.js','catalog.js','app/progress.js','engine/index.js','app/ui.js','components/engine-art.js','app/home.js','app/studio.js','app/learn.js','app/personal.js','app/main.js']
const modules=order.map(file=>{
  const name=rel=>JSON.stringify(normalize(join(dirname(file),rel)))
  const exported=new Set()
  const body=read('dist/'+file)
    .replace(/^import (\{[^}]+\}) from '([^']+)'/gm,(_,binding,path)=>'const '+binding+'=modules['+name(path)+']')
    .replace(/import\('([^']+)'\)/g,(_,path)=>'Promise.resolve(modules['+name(path)+'])')
    .replace(/^export \{([^}]+)\}/gm,(_,names)=>{names.split(',').forEach(k=>exported.add(k.trim()));return ''})
    .replace(/^export ((?:async )?(?:function|class|const) ([\w$]+))/gm,(_,def,symbol)=>{exported.add(symbol);return def})
  return `modules[${JSON.stringify(file)}]=(()=>{\n${body}\nreturn {${[...exported].join(',')}}\n})();`
}).join('\n')
const data=(file,type)=>'data:'+type+';base64,'+readFileSync('dist/'+file).toString('base64')
const pdf=Object.fromEntries(readdirSync('dist/sheets').map(f=>[f,data('sheets/'+f,'application/pdf')]))
const icon=data('icon.svg','image/svg+xml')
const style=css.replace(/url\("\.\/(assets\/fonts\/[^"]+)"\)/g,(_,f)=>'url("'+data(f,'font/woff')+'")')
const script=`"use strict";\nwindow.localPDF=${JSON.stringify(pdf)};\nwindow.localIcon="${icon}";\nconst modules={};\n${modules}`
out('Decode-Lab.html',html.replace('</body>',()=>'<template id="licenses"><pre>'+notices.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</pre></template></body>').replace('<link rel="stylesheet" href="./style.css">',()=>'<style>'+style+'</style>')
  .replace('./icon.svg',icon).replace(/<meta property="og:image".*\n/,'')
  .replace(/<script type="module".*<\/script>/,()=>'<script>'+script.replace(/<\/script/gi,'<\\/script')+'</script>'))
console.log('Built static site in dist/ and self-contained dist/Decode-Lab.html')

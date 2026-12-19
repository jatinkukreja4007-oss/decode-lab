// Optional same-origin QA page. Copy only these two files to dist/ after building.
// Open /viewport.html?w=390&test=1 in a browser with the preview running.
// It deliberately resets the test origin's data. Use a fresh local QA profile.
import { lessons } from './catalog.js'
const params=new URLSearchParams(location.search)
const w=Number(params.get('w'))||390
const f=document.querySelector('iframe'),log=document.querySelector('#log')
const test=params.has('test')
f.width=w; f.height=Number(params.get('h'))||(w===390?844:w===768?1024:960)
if(params.has('fit'))f.style.transform='scale('+Math.min(1,innerWidth/w,innerHeight/f.height)+')'
const d=()=>f.contentDocument
const q=s=>d().querySelector(s)
const wait=ms=>new Promise(r=>setTimeout(r,ms))
function report(line){log.textContent+=line+'\n'}
function check(value,label){if(!value)throw Error(label+' @ '+f.contentWindow.location.hash)}
async function until(handle,label){
  for(let i=0;i<250;i++){
    if(handle())return
    await wait(15)
  }
  throw Error('Timeout '+label)
}
async function ready(sel){
  await until(()=>q(sel),sel)
  await d().fonts.ready
}
const click=s=>{check(q(s),s);q(s).click()}
const action=name=>click('[data-act="'+name+'"]')
const set=(s,v)=>{
  q(s).value=v
  for(const name of ['input','change'])q(s).dispatchEvent(new Event(name,{bubbles:true}))
}
const content=s=>q(s).textContent
const go=async(route,sel)=>{
  const old=q('main').firstElementChild
  f.contentWindow.location.hash='/'+route
  await until(()=>!old.isConnected,route);await ready(sel)
}
async function open(path,sel){
  await new Promise(resolve=>{f.onload=resolve;f.src=path})
  await ready(sel)
  f.contentWindow.addEventListener('error',e=>report('ERROR '+e.message))
  f.contentWindow.addEventListener('unhandledrejection',e=>report('ERROR '+e.reason))
}
function width(){
  check(d().documentElement.scrollWidth<=w,'Horizontal overflow '+d().documentElement.scrollWidth+' / '+w)
}
async function run(){
  log.hidden=false
  report('Running '+w)
  const key='decode-lab.v1'
  // Namespace these ephemeral browser tests by serving only on a local test host.
  if(!['localhost','127.0.0.1'].includes(location.hostname))throw Error('Local preview only')
  const old=localStorage.getItem(key)
  try{
    localStorage.removeItem(key)
    await open('./index.html','#demo');width()
    action('forward');check(content('#demoCaption').includes('Exchange'),'preview')
    action('back');set('#demo','selection');action('play')
    await until(()=>content('#demoCaption').includes('2 /'),'autoplay')
    action('play');action('reset')
    action('theme')
    await open('./index.html?reload','#demo')
    check(d().documentElement.dataset.theme==='sand','theme')
    action('theme')
    if(w<940){
      click('.hamburger');check(q('#nav.open'),'menu')
      d().dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))
      check(!q('#nav.open'),'escape');click('.hamburger')
    }
    click('#nav a[href="#/learn"]');await ready('#search')
    set('#search','binary search');set('#track','Searching & sorting')
    check(d().querySelectorAll('.record').length===1,'search')
    click('.record');await ready('#check');width()
    action('done');action('save')
    click('article a[href="#/visualize/binary"]');await ready('#input')
    set('#input','4,2;2');click('#edit button');check(content('#invalid').includes('sorted'),'validation')
    set('#input','1,2,3,7,10;7');click('#edit button')
    check(!content('#invalid'),'custom')
    action('next');check(content('#count').includes('Step 2'),'step')
    action('prev');action('end');check(content('.output code')==='3','result')
    action('reset');set('#seek','2');check(content('#count').includes('Step 3'),'seek')
    set('#speed','4');action('play')
    await until(()=>content('.output code')==='3','play')
    const copied=[]
    Object.defineProperty(f.contentWindow.navigator,'clipboard',{value:{writeText:async value=>copied.push(value)}})
    action('share');check(copied[0]?.endsWith('input=1%2C2%2C3%2C7%2C10%3B7'),'share')
    await open(copied[0].replace('index.html','index.html?shared'),'#input')
    check(q('#input').value==='1,2,3,7,10;7','shared input')
    width()
    report('PASS home, playback, reload, navigation, filter, bookmark, quiz link, editor, seek, URL round trip (clipboard stub)')
    click('.related a[href="#/practice/binary"]');await ready('#submit')
    check(!content('#feedback')&&q('#submit').disabled,'answer hidden')
    action('hint');action('hint')
    const choose=v=>[...d().querySelectorAll('.choice')].find(n=>n.textContent===v).click()
    choose('2 then 4');click('#submit');check(content('#feedback').includes('Try this again'),'incorrect')
    action('retry');choose('2 then 3');click('#submit');check(content('#feedback').includes('Correct'),'correct')
    width()
    action('advance');action('reveal')
    check(content('#feedback').includes('unscored')&&content('#score').startsWith('1 / 2'),'score')
    set('#kind','Implement');action('reveal');check(q('#feedback .codebox'),'solution')
    click('#related a[href="#/notes/binary"]');await ready('a[download]')
    const pdf=await fetch(q('a[download]').href)
    check((await pdf.text()).startsWith('%PDF-'),'PDF')
    let print=false
    f.contentWindow.print=()=>print=true
    action('print');check(print,'print action')
    await open('./index.html#/progress','.metrics')
    check(content('.metrics').includes('50%')&&content('.metrics').includes('1 / 26'),'progress')
    check(q('.splitgrid a[href="#/notes/binary"]'),'bookmark')
    width()
    report('PASS hints, wrong answer, retry, score, reveal, implementation, PDF bytes, print handler, saved activity')
    await go('settings','#motion');set('#motion','reduce')
    await open('./index.html?reload#/settings','#motion')
    check(d().documentElement.classList.contains('reduce'),'motion')
    let exportURL=''
    f.contentWindow.HTMLAnchorElement.prototype.click=function(){exportURL=this.href}
    action('export')
    const data=await (await fetch(exportURL)).text()
    f.contentWindow.confirm=()=>true
    action('clear');check(!JSON.parse(localStorage.getItem(key)).done.length,'clear')
    const transfer=new DataTransfer()
    transfer.items.add(new File([data],'progress.json',{type:'application/json'}))
    q('#import').files=transfer.files
    q('#import').dispatchEvent(new Event('change'))
    await until(()=>JSON.parse(localStorage.getItem(key)).done.includes('binary'),'import')
    await go('practice','#timed');click('#timed');check(content('#time').includes('60'),'timer')
    click('#timed')
    await go('visualize/pandas','table');set('#preset','1');action('end')
    check(content('.output code')==='30','iloc')
    report('PASS motion, export bytes, confirmed reset, JSON import, timer start, Pandas preset')
    for(const route of ['learn','visualize','practice','notes','settings','about','privacy','contribute','changelog','roadmap','progress']){
      await go(route,'h1')
      check(!content('h1').includes('not found'),route);width()
    }
    for(const l of lessons){
      for(const route of ['learn','notes','practice','visualize']){
        await go(route+'/'+l.slug,route==='practice'?'#quiz':route==='visualize'?'#picture':'article')
        if(route==='visualize'){
          action('end');check(content('.output code')===l.expected,l.slug+' result')
        }
        width()
      }
    }
    await go('visualize/fibonacci','#picture')
    action('end')
    check(d().querySelectorAll('.treeview circle').length===9,'fib tree')
    action('reset')
    check(d().querySelectorAll('.treeview circle').length===1,'tree reset')
    width()
    report('PASS Fibonacci tree, nine call nodes and reset')
    report('PASS 11 directories and supporting pages, 104 topic pages, 26 final states and horizontal bounds')
    await open('./Decode-Lab.html','#demo')
    click('.actions a:last-child');await ready('#picture');action('end')
    check(content('.output code')==='[2, 3, 5, 6, 8]','offline sort')
    click('.related a[href="#/notes/bubble"]');await ready('a[download]')
    check(q('a[download]').href.startsWith('data:application/pdf;base64,'),'offline PDF')
    report('PASS single HTML navigation, sort and embedded PDF')
    report('DONE '+w)
  }finally{
    if(old===null)localStorage.removeItem(key)
    else localStorage.setItem(key,old)
  }
}
if(test)run().catch(e=>report('FAILED '+e.stack))
else{
  const route=params.get('route')||''
  await open('./index.html#/'+route,'main h1')
  if(params.has('step'))set('#seek',params.get('step'))
  if(params.has('light')&&d().documentElement.dataset.theme==='forest')action('theme')
  if(params.has('feedback')){click('.choice input');click('#submit')}
  if(params.has('scroll'))f.contentWindow.scrollTo({top:+params.get('scroll'),behavior:'instant'})
}
// Show the rules inside the production print block without invoking a print dialog.
if(params.has('print')){
  const style=d().createElement('style')
  for(const sheet of [...d().styleSheets])for(const rule of [...sheet.cssRules]){
    if(rule.conditionText==='print')style.textContent+=[...rule.cssRules].map(x=>x.cssText).join('\n')
  }
  d().head.append(style)
}

import {$,$$,esc,icon,ib,link,button,select,wrap,crumbs,related,code,share,copy,listen,persist} from './ui.js'
import {trace,Player} from '../engine/index.js'

const labels={
  binary:['Found','Missing','Duplicates','Empty'],
  bubble:['Mixed','Descending','Sorted','Duplicates','Empty'],
  recursion:['Before call','After call','Base case','Five calls'],
  digits:['Positive','Negative','Zero','Overflow','Palindrome'],
  'two-sum':['One pair','Equal pair','No pair','Negative'],
  pandas:['Label F','Position 1','Last row','Label A'],
  numpy:['Slice','Last item','Negative bounds','Empty slice','Empty array'],
  sql:['Tied maximum','One distinct','Tied second','Empty']
}
function presetTitle(id,v,i){
  const name=labels[id]||(['merge','selection','insertion'].includes(id)?labels.bubble:[])
  return name[i]||(v?'Example '+(i+1):'Empty input')
}
function nodes(s,id){
  const tree=id==='tree',a=s.values,n=a.length
  const coords=a.map((_,i)=>{
    if(tree){
      const level=Math.floor(Math.log2(i+1))
      return [(i+1.5-2**level)*360/2**level,26+58*level]
    }
    const rad=2*Math.PI*i/n
    return [180+125*Math.sin(rad),112-85*Math.cos(rad)]
  })
  return `<svg viewBox="0 0 360 230" class="graph" aria-label="${tree?'Binary tree':'Undirected graph'}" role="img">
    ${s.links.map(([a,b])=>`<path d="M${coords[a].join(' ')}L${coords[b].join(' ')}" stroke="var(--muted)" stroke-width="1.6"/>`).join('')}
    ${coords.map(([x,y],i)=>`<g class="${s.focus.includes(i)?'hot':s.visited.includes(i)?'seen':''}"><circle cx="${x}" cy="${y}" r="18"/><text x="${x}" y="${y+5}" text-anchor="middle">${a[i]}</text></g>`).join('')}</svg>
    <small>Visited in order · ${s.visited.map(i=>a[i]).join(' › ')||'none yet'}</small>`
}
function diagram(s,id){
  const active=i=>s.focus.includes(i)?'hot':''
  if(['bfs','dfs','tree'].includes(id)&&s.values.length)return nodes(s,id)
  if(id==='pandas')return `<table><thead><tr><th>Position</th><th>Label</th><th>Score</th></tr></thead><tbody>${s.values.map((v,i)=>`<tr class="${active(i)}"><td>${i}</td><td>${'ACFK'[i]}</td><td>${v}</td></tr>`).join('')}</tbody></table>`
  if(id==='growth')return `<div class="growth">${Object.entries(s.map).map(([k,v])=>`<div>${esc(k)}<progress max="${Math.max(...Object.values(s.map),1)}" value="${v}"></progress>${v}</div>`).join('')}</div>`
  const marks=i=>Object.entries(s.marks).filter(([,v])=>v===i).map(([k])=>k).join(' / ')
  const counts={}
  return `<div class="cells ${id==='stack'?'vertical':''}">${s.values.map((v,i)=>{
    counts[v]=(counts[v]||0)+1
    const pointer=marks(i)||(id==='stack'&&i===s.values.length-1?'top':id==='queue'&&i===0?'front':id==='linked'&&i===0?'head':'')
    return `<div data-cell="${esc(v)}_${counts[v]}" class="cell ${active(i)}"><b>${esc(v)}</b><small>${i}</small>${pointer?`<em>${pointer}</em>`:''}</div>${id==='linked'?'<span>→</span>':''}`
  }).join('')||'<small>Empty</small>'}${id==='linked'?'null':''}</div>`
}
function entries(obj){
  return Object.entries(obj).map(([k,v])=>`<span>${esc(k)} <b>${esc(v)}</b></span>`).join('')
}
// Build a stable layout from the actual call events. Seeking never moves an existing node.
function callTree(player){
  const nodes=[],path=[]
  let leaf=0
  for(const [i,s] of player.tape.steps.entries()){
    if(s.operation==='Push'){
      const parent=path.at(-1)
      const node={parent,start:i,n:s.variables.n,y:24+path.length*53,children:[]}
      if(parent)parent.children.push(node)
      nodes.push(node);path.push(node)
    }else if(s.operation==='Pop'){
      const node=path.pop()
      node.end=i
      node.result=s.variables.value
      node.x=node.children.length?(node.children[0].x+node.children.at(-1).x)/2:24+leaf++*48
    }
  }
  const w=leaf*48,h=Math.max(...nodes.map(n=>n.y))+24
  const now=player.index,shown=nodes.filter(n=>n.start<=now)
  const current=shown.filter(n=>n.end>now).at(-1)
  const edges=shown.filter(n=>n.parent).map(n=>`<path d="M${n.parent.x} ${n.parent.y} L${n.x} ${n.y}" stroke="var(--muted)" fill="none"/>`)
  const points=shown.map(n=>{
    const done=n.end<=now
    return `<g transform="translate(${n.x},${n.y})" class="${n===current?'hot':done?'seen':''}">
      <circle r="18"/><text y="5" text-anchor="middle">${done?'='+n.result:n.n}</text></g>`
  })
  return `<div class="calls"><small>Fibonacci calls · n on entry, = value on return</small>
    <div tabindex="0" class="treeview" aria-label="Scrollable call tree">
    <svg class="graph" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${shown.length} calls entered, ${shown.filter(n=>n.end<=now).length} returned">${edges.join('')}${points.join('')}</svg></div></div>`
}

function stateView(step,id,player){
  const s=step.state
  return `<div class="diagram">${id==='fibonacci'?callTree(player):diagram(s,id)}
    ${s.stack.length?`<div class="stack"><small>${id==='bfs'?'Queue · front first':'Call stack · newest last'}</small><div class="row">${s.stack.map((v,i)=>`<b class="${i===s.stack.length-1?'hot':''}">${esc(v)}</b>`).join('')}</div></div>`:''}
    ${Object.keys(s.map).length&&id!=='growth'?`<div class="vars map">${entries(s.map)}</div>`:''}</div>
    <div class="vars">${entries(step.variables)||'<small>No active variables</small>'}</div>
    <div class="output"><small>Console</small> <code>${esc(s.result||'—')}</code></div>`
}
export function studio(root,l,params){
  const id=l.lab
  const given=params.get('input')??(params.has('preset') && /^\d{1,2}$/.test(params.get('preset')) ? l.presets[+params.get('preset')]:undefined)??l.example
  const hint=l.language==='Java'?'This is a deterministic trace. Java runs separately.':'Selected '+(id==='pandas'?'Pandas':id==='numpy'?'NumPy':'SQL')+' behavior only. No live runtime.'
  root.innerHTML=wrap(`${crumbs('visualize','Visualizer Studio',l)}
    <div class="row between"><h1>${esc(l.title)}</h1>${share()}</div>
    <form id="edit" class="panel"><div class="formrow">
      <label>Preset${select('preset',[['','Custom'],...l.presets.map((v,i)=>[String(i),presetTitle(id,v,i)])],'Preset')}</label>
      <label>Input<input id="input" spellcheck="false" autocomplete="off" maxlength="160" value="${esc(given)}" aria-describedby="format invalid"></label>
      <button class="btn primary">Apply input</button></div>
      <small id="format">${esc(l.format)}</small><div id="invalid" role="alert"></div>
    </form>
    <div class="desk">
      <section class="panel work">
        <div class="row between"><strong id="op"></strong><span class="mono" id="count"></span></div>
        <div id="picture"></div>
        <div id="reason" aria-live="polite"></div>
        <input id="seek" type="range" min="0" value="0" aria-label="Execution step">
        <div class="row transport">${ib('reset','RotateCcw','Restart')}${ib('prev','StepBack','Previous step')}${ib('play','Play','Play')}${ib('next','StepForward','Next step')}${ib('end','SkipForward','Skip to end')}
        ${select('speed',[0.5,1,1.5,2,4].map(r=>[String(r),r+'×']),'Playback speed','1')}</div>
        <small class="keys">Space to play or pause · Left and right to step</small>
      </section>
      <section>${code(l)}<p class="fine">${hint}</p><details class="cost"><summary>Time &amp; space</summary><p>${esc(l.complexity)}</p></details></section>
    </div>${related(l,'visualize')}`)
  const act=a=>$('[data-act="'+a+'"]')
  let player
  function paint(){
    const {index,last,playing,current}=player
    const oldPtr=new Map([...document.querySelectorAll('.cell em')].map(el=>[el.textContent,el.getBoundingClientRect()]))
    const before=new Map($$('[data-cell]').map(el=>[el.dataset.cell,el.getBoundingClientRect()]))
    const old=$('.stack b:last-child')?.textContent
    const scroll=$('.treeview')?.scrollLeft||0
    $('#picture').innerHTML=stateView(current,id,player)
    const tree=$('.treeview')
    if(tree){
      const pos=tree.querySelector('.hot')?.getBoundingClientRect()
      const bounds=tree.getBoundingClientRect()
      tree.scrollLeft=pos?pos.left-bounds.left+pos.width/2-bounds.width/2:scroll
    }
    if(!document.documentElement.classList.contains('reduce')){
      for(const el of $$('[data-cell]')){
        const a=before.get(el.dataset.cell),b=el.getBoundingClientRect()
        if(a&&(a.x!==b.x||a.y!==b.y)) el.animate([{transform:`translate(${a.x-b.x}px,${a.y-b.y}px)`},{transform:'translate(0,0)'}],{duration:Math.min(360,680/player.rate),easing:'ease-out'})
      }
      for(const el of document.querySelectorAll('.cell em')){
        const a=oldPtr.get(el.textContent),b=el.getBoundingClientRect()
        if(a&&a.x!==b.x)el.animate([{transform:'translateX('+(a.x-b.x)+'px)'},{transform:'none'}],{duration:230,easing:'ease-out'})
      }
      const top=$('.stack b:last-child')
      if(top&&old!==top.textContent)top.animate([{transform:'translateY(-14px)',opacity:0},{transform:'none',opacity:1}],{duration:230})
    }
    $('#op').textContent=current.operation
    $('#count').textContent='Step '+(index+1)+' / '+(last+1)
    $('#reason').textContent=current.explanation
    $('#seek').max=last;$('#seek').value=index;$('#seek').disabled=!last
    act('prev').disabled=act('reset').disabled=index===0&&!playing
    act('next').disabled=act('end').disabled=index===last
    act('play').disabled=index===last
    act('play').innerHTML=icon(playing?'Pause':'Play')
    act('play').title=playing?'Pause':'Play'
    act('play').setAttribute('aria-label',act('play').title)
    const line=$('[data-line="'+current.line+'"]')
    $('.activeLine')?.classList.remove('activeLine')
    if(line){
      line.classList.add('activeLine')
      const pre=$('pre')
      if(line.offsetTop<pre.scrollTop||line.offsetTop+line.offsetHeight>pre.scrollTop+pre.clientHeight)pre.scrollTop=line.offsetTop-pre.clientHeight/2
    }
  }
  function apply(value,initial=false){
    let tape
    try{
      tape=trace(id,value)
      $('#invalid').textContent=''
      $('#input').removeAttribute('aria-invalid')
    }catch(e){
      $('#invalid').textContent=e.message+' Showing the last valid trace.'
      $('#input').setAttribute('aria-invalid','true')
      if(player){player.pause();return}
      tape=trace(id,l.example)
    }
    player?.dispose()
    player=new Player(tape,paint)
    player.speed(+$('#speed').value)
    $('#preset').value=l.presets.includes(value)?String(l.presets.indexOf(value)):''
    if(!initial)persist(true)
  }
  apply(given,true)
  $('#preset').onchange=e=>{
    if(e.target.value===''){$('#input').focus();return}
    $('#input').value=l.presets[e.target.value]
    apply($('#input').value)
  }
  $('#input').oninput=()=>{$('#preset').value='';player.pause()}
  $('#edit').onsubmit=e=>{e.preventDefault();apply($('#input').value)}
  act('copy').onclick=()=>copy(l.code,'Code')
  act('share').onclick=()=>{
    const value=player.tape.input
    const preset=l.presets.indexOf(value)
    const arg=preset>=0?'preset='+preset:'input='+encodeURIComponent(value)
    copy((location.protocol==='file:'?'':location.href.split('#')[0])+'#/visualize/'+l.slug+'?'+arg)
  }
  act('prev').onclick=()=>player.previous()
  act('next').onclick=()=>player.next()
  act('play').onclick=()=>player.playing?player.pause():player.play()
  act('reset').onclick=()=>player.reset()
  act('end').onclick=()=>player.seek(player.last)
  $('#seek').oninput=e=>player.seek(+e.target.value)
  $('#speed').onchange=e=>player.speed(+e.target.value)
  const off=listen(document,'keydown',e=>{
    if(e.target.closest('button,a,input,summary,select,textarea,[contenteditable]')||e.ctrlKey||e.metaKey||e.altKey)return
    const a={ArrowLeft:'prev',ArrowRight:'next',' ':'play'}[e.key]
    if(a){e.preventDefault();act(a).click()}
  })
  return ()=>{off();player.dispose()}
}

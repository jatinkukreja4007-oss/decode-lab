import { $, $$, icon, link, ib, esc, tracks, lessons, find, daily, p, select, nextLesson } from './ui.js'
import { trace, Player } from '../engine/index.js'
import { machine, drawMachine, drawing } from '../components/engine-art.js'
export function home(root){
  const question=daily()
  const start=nextLesson()
  root.innerHTML=`<section class="hero"><div class="wrap intro">
    <div class="pitch">
      <div class="byline"><span></span>by decodewith.jatin</div>
      <h1>Don't memorize.<br><em>Decode.<svg aria-hidden="true" viewBox="0 0 350 28"><path d="M5 23 Q128 -5 343 10 Q210 5 110 22" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></em></h1>
      <p>Learn algorithms by watching them run. Step through code, predict the output, and practice at your own pace.</p>
      <div class="row actions">${link('learn','Start Learning','BookOpen','btn primary')}${link('visualize/bubble','Try a Visualizer','CirclePlay')}</div>
    </div>
    <div class="showcase" aria-label="The Decode Engine">
      <div class="gridplane"></div>
      <div class="machinebox">
        ${machine()}
        <div class="concepts">
          ${[['arrays','Braces','Arrays','Read values by index'],['recursion','Layers','Recursion','Trace each call'],['two-sum','Hash','Hashing','Find a complement']].map(([id,sym,name,info],i)=>`<a class="keycap k${i}" href="#/learn/${id}" aria-label="Learn ${name}">${icon(sym,23)}<span>${name}<small>${info}</small></span></a>`).join('')}
        </div>
      </div>
      <div class="deck">
        <div class="decktitle"><i></i>The Decode Engine</div>
        <div class="controls">
          ${select('demo',[['bubble','Bubble sort'],['selection','Selection sort'],['insertion','Insertion sort']],'Choose preview')}
          <span class="split"></span>
          ${ib('back','StepBack','Previous step')}${ib('play','Play','Play preview')}${ib('forward','StepForward','Next step')}${ib('reset','RotateCcw','Restart preview')}
        </div>
        <div id="demoCaption"></div>
      </div>
    </div>
  </div></section>
  <div class="wrap homebody"><section id="tracks">
    <div class="between row sectionhead"><h2>Learning tracks</h2>${link('learn','View all lessons','LayoutGrid','textbtn')}</div>
    <div class="trackgrid">${tracks.map((t,i)=>{
      const all=lessons.filter(l=>l.track===t),done=all.filter(l=>p.done.includes(l.slug)).length
      return `<details class="track"><summary><span><strong>${esc(t)}</strong><small>${all.length} lessons${done?' · '+done+' complete':''}</small></span>${drawing(i)}${icon('ChevronDown',17)}</summary><div class="topics">${all.map(l=>link('learn/'+l.slug,l.title,p.done.includes(l.slug)?'CircleCheck':'BookOpen','line')).join('')}</div></details>`
    }).join('')}</div>
  </section>
  <section class="homepair"><div class="challenge">
    <div class="kicker">${icon('Zap')} Daily challenge</div><h2>${esc(question.prompt)}</h2>
    <p>${esc(find(question.slug).title)} · ${question.type}</p>${link('practice/'+question.slug+'?q='+question.id,'Try challenge','Target','btn primary')}
  </div><div class="noteslist"><div class="between row"><h2>Latest notes</h2>${link('notes','All notes','','inline')}</div>${lessons.slice(-4).reverse().map(l=>link('notes/'+l.slug,l.title,'FileText','line')).join('')}</div></section>
  <section class="how"><div><div class="kicker">How it works</div><h2>Learn by <span class="flip">tracing code</span></h2></div>
    <div><p>Choose a lesson, run its example one step at a time, then predict the result on your own. Bookmark a note for revision. Your progress stays on this device.</p>${link(start?'learn/'+start.slug:'progress',start?'Up next · '+start.title:'Review progress','BookOpen','inline')}</div>
  </section>
  <section class="how"><h2>Open source</h2><div><p>Decode Engine turns algorithms into replayable steps. Explore the MIT-licensed source, write a lesson or help check an example.</p>${link('contribute','Contribute to Decode Lab','GitBranch','inline')}</div></section></div>`
  let player
  const control=a=>$('.deck [data-act="'+a+'"]')
  function draw(){
    const {current:s,index,last,playing}=player
    drawMachine($('.machine'),s,!document.documentElement.classList.contains('reduce'))
    control('back').disabled=index===0;control('reset').disabled=index===0&&!playing
    control('forward').disabled=index===last
    control('play').innerHTML=icon(playing?'Pause':index===last?'RotateCcw':'Play',19)
    control('play').setAttribute('aria-label',playing?'Pause preview':index===last?'Replay preview':'Play preview')
    control('play').title=control('play').getAttribute('aria-label')
    $('#demoCaption').innerHTML=`<span>${index+1} / ${last+1}</span> ${esc(s.explanation)}`
    $('.machine').setAttribute('aria-label',s.state.values.join(', ')+'. '+s.explanation)
  }
  function load(){
    player?.dispose()
    const id=$('#demo').value
    player=new Player(trace(id,find(id).example),draw)
    $('.actions a:last-child').href='#/visualize/'+id
    draw()
  }
  load()
  $('#demo').onchange=load
  control('play').onclick=()=>{if(player.index===player.last)player.reset();player.playing?player.pause():player.play()}
  control('back').onclick=()=>player.previous()
  control('forward').onclick=()=>player.next()
  control('reset').onclick=()=>player.reset()
  $$('.track').forEach(t=>t.ontoggle=()=>{if(t.open)$$('.track').forEach(x=>{if(x!==t)x.open=false})})
  const flip=$('.flip')
  let j=0
  const words=['tracing code','sorting arrays','unwinding calls','hashing values']
  const timer=setInterval(()=>{
    if(document.hidden||document.documentElement.classList.contains('reduce')||flip.getBoundingClientRect().top>innerHeight)return
    flip.textContent=words[++j%words.length]
    flip.animate([{opacity:0,transform:'rotateX(-85deg)'},{opacity:1,transform:'rotateX(0deg)'}],{duration:420})
  },3400)
  return ()=>{player.dispose();clearInterval(timer)}
}

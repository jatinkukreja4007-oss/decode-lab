import { $, $$, bank, find, esc, link, button, select, wrap, related, share, saveBtn, code, p, persist, heroTitle, tracks, lessons, icon, empty, crumbs, copy, tracker, trackIcon } from './ui.js'

export function directory(root,route,params){
  const [title,sub]={
    learn:['Learn','Follow the tracks in order or jump to a concept you want to understand.'],
    visualize:['Visualizer Studio','Choose an example. Change the input and trace every operation.'],
    notes:['Notes library','Review a worked example, copy the code or print a study sheet.']
  }[route]
  root.innerHTML=wrap(`${heroTitle('Curriculum',title,sub)}
    <div class="filters"><label class="search">${icon('Search')}<input id="search" type="search" aria-label="Search topics" placeholder="Search topics, languages, concepts…"></label>
    ${select('track',[['','All tracks'],...tracks],'Track',params.get('track'))}
    ${select('level',[['','All levels'],'Beginner','Intermediate'],'Level')}
    ${select('state',[['','All topics'],['ready','Prerequisites met'],['saved','Bookmarked'],['done','Completed'],...(route==='notes'?[['pdf','PDF sheets']]:[])],'Filter status')}</div>
    <p class="fine" id="matches" aria-live="polite"></p><div id="catalog"></div>`)
  const refresh=()=>{
    const q=$('#search').value.trim().toLowerCase(), tr=$('#track').value, lv=$('#level').value, state=$('#state').value
    const shown=lessons.filter(l=>(!tr||l.track===tr)&&(!lv||l.difficulty===lv)&&
      [l.title,l.outcome,l.track,l.language,l.slug,l.intuition].join(' ').toLowerCase().includes(q)&&
      (!state||({ready:l.prerequisites.every(k=>p.done.includes(k)),saved:p.saved.includes(l.slug),done:p.done.includes(l.slug),pdf:l.pdf})[state]))
    $('#matches').textContent=shown.length+' of '+lessons.length+' topics'
    $('#catalog').innerHTML=tracks.map(t=>{
      const group=shown.filter(l=>l.track===t)
      return !group.length?'':`<section class="group"><h2>${icon(trackIcon(group[0]),24)} ${esc(t)}</h2><div class="listing">${group.map(l=>`
        <a class="record" href="#/${route}/${l.slug}">
          <div><strong>${esc(l.title)} ${tracker(l)}</strong>
          <p>${esc(l.outcome)}</p>
          <small>${l.prerequisites.length?'After '+l.prerequisites.map(s=>esc(find(s).title)).join(', '):'No prerequisites'}</small></div>
          <div class="meta">${esc(l.language)} · ${esc(l.difficulty)} <br>${l.minutes} min ${l.pdf&&route==='notes'?' · PDF':''}</div>
        </a>`).join('')}</div></section>`
    }).join('')||empty('No matching topics','Try another search or clear a filter.')
  }
  $$('.filters input,.filters select').forEach(el=>el.oninput=refresh)
  refresh()
}

export function article(root,l,note){
  const next=lessons[lessons.indexOf(l)+1]
  if(!note){p.last=l.slug;persist()}
  const sections=[
    ['Intuition',`<p>${esc(l.intuition)}</p>`],
    ['Worked example',`<div class="example"><small>Input</small><code>${esc(l.example)}</code><small>Result</small><code>${esc(l.expected)}</code></div><ol>${l.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>${link('visualize/'+l.slug,'Trace this example','CirclePlay','btn small no-print')}`],
    [l.language+' implementation',`<p class="fine">${l.language==='Java'?'Use Java 17+ with import java.util.*; above your class. Place these members inside it. Use the input bounds below.':'Reference syntax. The browser simulates the selected operation.'}</p><p>${esc(l.format)}</p>${code(l)}`],
    ['Time & space',`<p>${esc(l.complexity)}</p>`],
    ['Common mistakes',`<p>${esc(l.pitfalls)}</p>`]
  ]
  root.innerHTML=wrap(`${crumbs(note?'notes':'learn',note?'Notes':'Learn',l)}
    <div class="articleHead"><div class="kicker">${note?'Revision notes':'Lesson'} · ${esc(l.difficulty)} · ${l.minutes} min</div>
    <h1>${esc(l.title)}</h1><p>${esc(l.outcome)}</p></div>
    <div class="row tools no-print">${saveBtn(l)}${share()}${button('print','Print / Save PDF','Printer')}
    ${l.pdf?`<a class="btn" href="${window.localPDF?.[l.pdf]||'./sheets/'+l.pdf}" download="${l.pdf}">${icon('Download')}Download PDF</a>`:''}</div>
    <div class="reading"><article>
    ${l.prerequisites.length?`<div class="fine no-print">Prerequisite · ${l.prerequisites.map(k=>link('learn/'+k,find(k).title,'','inline')).join(', ')}</div>`:''}
    ${sections.map(([title,html],i)=>`<section id="part${i}"><h2>${esc(title)}</h2>${html}</section>`).join('')}
    <div class="no-print" id="check"><h2>Quick check</h2><div id="quiz"></div></div>
    <div class="row no-print finish">${!note?button('done',p.done.includes(l.slug)?'Completed':'Mark complete','Check','btn primary'):''}
    ${next?link('learn/'+next.slug,'Next · '+next.title):link('progress','View progress')}</div>
    ${related(l,note?'notes':'learn')}
    <small>${esc(l.source)} · Jatin Kukreja</small></article>
    <aside><strong>On this page</strong>${[...sections,['Quick check']].map(([title],i)=>`<button data-section="${i===sections.length?'check':'part'+i}">${esc(title)}</button>`).join('')}
    ${related(l,note?'notes':'learn')}${l.reel?`<a href="${esc(l.reel)}">Watch the reel</a>`:''}</aside></div>`)
  $$('[data-section]').forEach(b=>b.onclick=()=>{
    const part=$('#'+b.dataset.section)
    part.tabIndex=-1;part.focus({preventScroll:true});part.scrollIntoView()
  })
  const act=a=>$('[data-act="'+a+'"]')
  act('print').onclick=()=>window.print()
  act('copy').onclick=()=>copy(l.code,'Code')
  act('share').onclick=()=>copy((location.protocol==='file:'?location.hash:location.href).split('?')[0])
  act('save').onclick=()=>{
    p.saved=p.saved.includes(l.slug)?p.saved.filter(s=>s!==l.slug):[...p.saved,l.slug]
    persist()
    act('save').innerHTML=icon('Bookmark')+(p.saved.includes(l.slug)?'Bookmarked':'Bookmark')
  }
  if(!note)act('done').onclick=()=>{
    const was=p.done.includes(l.slug)
    p.done=was?p.done.filter(s=>s!==l.slug):[...p.done,l.slug];persist(!was)
    act('done').innerHTML=icon('Check')+(was?'Mark complete':'Completed')
  }
  return quiz($('#quiz'),bank.find(q=>q.slug===l.slug),false,null,true)
}

function quiz(el,q,timed,advance,quick=false){
  let timer,selected,hints=0,deadline
  const l=find(q.slug)
  const initial=()=>`<div class="row between"><small>${esc(l.title)} · ${esc(q.type)} · ${q.difficulty}</small><b id="time"></b></div>
    <h3>${esc(q.prompt)}</h3>
    ${q.type==='Implement'?'<small>Choose the correct implementation step. No code is executed.</small>':''}
    <fieldset><legend class="sr">Choose one answer</legend>${q.options.map((v,i)=>`<label class="choice"><input type="radio" name="answer" value="${i}">${esc(v)}</label>`).join('')}</fieldset>
    <div id="hints" aria-live="polite"></div>
    <div class="row" id="submitrow"><button id="submit" class="btn primary" disabled>Submit answer</button>${button('hint','Hint 1','Lightbulb','textbtn')}${button('reveal','Reveal answer','Eye','textbtn')}</div>
    <div id="feedback" role="status"></div>`
  el.className='panel quiz'
  function end(reason){
    clearInterval(timer)
    const graded=reason==='graded',right=graded&&selected===q.answer
    if(graded){
      p.attempts.push({id:q.id,correct:right,date:dateKey()})
      persist(true)
      updateScore()
    }
    $$('.choice').forEach((label,i)=>{
      label.querySelector('input').disabled=true
      if(q.options[i]===q.answer)label.classList.add('correct')
      else if(q.options[i]===selected)label.classList.add('wrong')
    })
    $('#submitrow').hidden=true
    $('#feedback').innerHTML=`<h3>${right?'Correct':graded?'Try this again':reason==='time'?'Time’s up · unscored':'Revealed · unscored'}</h3>
      <strong>Answer · ${esc(q.answer)}</strong><p>${esc(q.rationale)}</p>
      ${q.type==='Implement'&&!quick?`<details class="cost"><summary>Worked solution &amp; complexity</summary>${code(l)}<p>${esc(l.complexity)}</p></details>`:''}
      <div class="row">${button('retry','Retry','RotateCcw')}${advance?button('advance','Next question','', 'btn primary'):''}
      ${quick?link('practice/'+l.slug,'Practice more'):link((right?'visualize/':'learn/')+l.slug,right?'Try the lab':'Review lesson')}</div>`
    $('[data-act="retry"]').onclick=start
    if(advance)$('[data-act="advance"]').onclick=advance
    if(!quick&&q.type==='Implement')$('[data-act="copy"]').onclick=()=>copy(l.code,'Code')
    $('#feedback').tabIndex=-1;$('#feedback').focus({preventScroll:true})
  }
  function start(){
    selected=undefined;hints=0
    el.innerHTML=initial()
    if(timed){
      deadline=Date.now()+60000
      $('#time').textContent='60 s'
      timer=setInterval(()=>{
        const seconds=Math.ceil((deadline-Date.now())/1000)
        $('#time').textContent=Math.max(0,seconds)+' s'
        if(seconds<=0)end('time')
      },250)
    }
    $$('.choice input').forEach(input=>input.onchange=()=>{selected=q.options[+input.value];$('#submit').disabled=false})
    $('#submit').onclick=()=>end(timed&&Date.now()>=deadline?'time':'graded')
    $('[data-act="hint"]').onclick=e=>{
      $('#hints').insertAdjacentHTML('beforeend',`<p>${esc(q.hints[hints++])}</p>`)
      if(hints===2)e.currentTarget.hidden=true
      else e.currentTarget.innerHTML=icon('Lightbulb')+'Hint 2'
    }
    $('[data-act="reveal"]').onclick=()=>end('reveal')
  }
  start()
  return ()=>clearInterval(timer)
}
import {stats,dateKey,daily} from './ui.js'
function updateScore(){
  const s=stats(p)
  if($('#score'))$('#score').textContent=`${s.correct} / ${p.attempts.length} correct · ${s.solved.size} solved`
}
export function practice(root,l,params){
  const todays=daily()
  root.innerHTML=wrap(`${heroTitle('Question bank','Practice','Predict a result or choose an implementation. Only submitted answers count toward accuracy.')}
    <div class="row between">${link('practice/'+todays.slug+'?q='+todays.id,'Daily challenge','Zap','btn small')}<strong id="score"></strong></div>
    <div class="filters">${select('topic',[['','All topics'],...lessons.map(l=>[l.slug,l.title])],'Topic',l?.slug)}
    ${select('level',[['','All levels'],'Beginner','Intermediate'],'Difficulty')}
    ${select('kind',[['','All types'],'Predict','Complexity','Concept','Implement'],'Question type')}
    <label class="switch"><input type="checkbox" id="timed" ${p.timed?'checked':''}>60 s timer</label></div>
    <div class="quizlayout"><div><div id="which" class="row between"></div><div id="quiz"></div></div><div id="related"></div></div>`)
  let dispose,offset=0
  function draw(qid){
    dispose?.()
    const matches=bank.filter(q=>(!$('#topic').value||q.slug===$('#topic').value)&&(!$('#level').value||q.difficulty===$('#level').value)&&(!$('#kind').value||q.type===$('#kind').value))
    const q=matches.find(x=>x.id===qid)||matches[offset%matches.length]
    if(!q){
      $('#which').innerHTML=$('#related').innerHTML=''
      $('#quiz').innerHTML=empty('No matching questions','Change the topic, level or question type.')
      return
    }
    offset=matches.indexOf(q)
    $('#which').innerHTML=`<span>Question ${offset+1} of ${matches.length}</span>${select('jump',matches.map((x,i)=>[x.id,(i+1)+'. '+find(x.slug).title+' · '+x.type]),'Jump to question',q.id)}`
    $('#jump').onchange=()=>draw($('#jump').value)
    $('#related').innerHTML=`<h3>${esc(find(q.slug).title)}</h3><p>${esc(find(q.slug).outcome)}</p>${related(find(q.slug),'practice')}`
    dispose=quiz($('#quiz'),q,$('#timed').checked,matches.length>1?()=>{offset++;draw();$('#which').scrollIntoView({block:'nearest'})}:null)
  }
  $$('.filters select').forEach(s=>s.onchange=()=>{offset=0;draw()})
  $('#timed').onchange=()=>{p.timed=$('#timed').checked;persist();draw()}
  updateScore();draw(params.get('q'))
  return ()=>dispose?.()
}

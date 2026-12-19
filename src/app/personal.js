import { $, $$, link, esc, button, wrap, heroTitle, lessons, p, fresh, parse, bank, stats, persist, icon, tracks, find, dateKey, nextLesson, toast, empty, ig, github, select } from './ui.js'
export function progress(root){
  const s=stats(p),next=nextLesson()
  const metrics=[['BookOpen','Lessons complete',p.done.length+' / '+lessons.length],['Target','Questions solved',s.solved.size+' / '+s.attempted.size+' tried'],['Check','Answer accuracy',s.accuracy===null?'—':s.accuracy+'%'],['Flame','Day streak',s.streak]]
  root.innerHTML=wrap(`<div class="row between">${heroTitle('On this device','My Progress')}${link('settings','Settings','Settings')}</div>
    <div class="metrics">${metrics.map(([sym,k,v])=>`<div class="panel">${icon(sym)}<small>${k}</small><h3>${v}</h3></div>`).join('')}</div>
    <div class="panel row between resume"><div><small>${next?'Suggested lesson':'All lessons complete'}</small><h3>${esc(next?.title||'Keep practicing')}</h3></div><div class="row">
      ${p.last?link('learn/'+p.last,'Resume · '+find(p.last).title,'BookMarked'):''}
      ${link(next?'learn/'+next.slug:'practice',next?'Start lesson':'Practice','Play','btn primary')}</div></div>
    <div class="splitgrid"><div class="panel"><h2>Activity</h2>
      <p>${p.attempts.length} answer${p.attempts.length===1?"":"s"} submitted · ${s.correct} correct</p>
      <div class="calendar">${Array.from({length:28},(_,i)=>{
        const day=dateKey(i-27),count=p.activity[day]||0
        return `<button data-date="${day}" aria-label="${day}, ${count} activities" class="${count?'studied':''} ${i===27?'today':''}">${day.slice(8)}${count?'<i></i>':''}</button>`
      }).join('')}</div><p id="day" aria-live="polite"></p><small>Last 28 local days. Completing a lesson, applying an input or answering counts as activity.</small></div>
      <div class="panel"><h2>Topic mastery</h2><p>Unique questions solved per track</p>
      ${tracks.map(t=>{
        const qs=bank.filter(q=>find(q.slug).track===t),count=qs.filter(q=>s.solved.has(q.id)).length
        return `<div class="meter"><div class="row between"><span>${esc(t)}</span><small>${count} / ${qs.length}</small></div><progress aria-label="${esc(t)}" value="${count}" max="${qs.length}"></progress></div>`
      }).join('')}</div>
      <section class="panel"><h2>Revision queue</h2>${s.review.size?[...s.review].map(id=>{const q=bank.find(q=>q.id===id);return link('practice/'+q.slug+'?q='+id,q.prompt,'RefreshCw','line')}).join(''):empty('Nothing due','Missed questions will appear here until you answer them correctly.')}</section>
      <section class="panel"><h2>Bookmarks</h2>${p.saved.length?p.saved.map(k=>link('notes/'+k,find(k).title,'Bookmark','line')).join(''):empty('No bookmarks yet','Use Bookmark on a lesson or note to save it here.')}</section></div>
    <p>Progress stays in this browser. ${link('settings','Back up your data','','inline')}</p>`)
  $$('.calendar button').forEach(b=>b.onclick=()=>{$('#day').textContent=b.dataset.date+' · '+(p.activity[b.dataset.date]||0)+' activities'})
  $('.today').click()
}
export function settings(root,theme){
  root.innerHTML=wrap(`${heroTitle('Accessibility & storage','Settings','Your preferences apply to this browser. No account or cloud sync.')}
    <div class="panel prefs">
    <label>Theme ${select('theme',[['forest','Dark forest'],['sand','Light sand']],'Theme',p.theme)}</label>
    <label>Animation ${select('motion',[['system','Follow device'],['reduce','Reduce motion'],['full','Allow motion']],'Animation',p.motion)}</label>
    <label>Use a 60-second practice timer <input id="timed" type="checkbox" ${p.timed?'checked':''}></label>
    <p>Tab moves between controls. Use Enter to open a panel or link. In a visualizer, use Space to play or pause and the left and right keys to move one step when focus is outside a control.</p>
    <h2>Local data</h2><p>Export a version 1 JSON backup before clearing browser data. Import replaces this browser’s progress and preferences after confirmation. Open only backups you created.</p>
    <div class="row">${button('export','Export JSON','Download')}<label class="btn file">${icon('Upload')}Import JSON<input type="file" id="import" accept=".json,application/json"></label>${button('clear','Reset progress','Trash2')}</div>
    <p role="alert" id="invalid"></p>${link('privacy','Privacy policy','','inline')}</div>`)
  $('#theme').onchange=e=>{p.theme=e.target.value;persist();theme()}
  $('#motion').onchange=e=>{p.motion=e.target.value;persist();theme()}
  $('#timed').onchange=e=>{p.timed=e.target.checked;persist()}
  $('[data-act="export"]').onclick=()=>{
    const a=document.createElement('a')
    a.download='decode-lab-'+dateKey()+'.json'
    a.href=URL.createObjectURL(new Blob([JSON.stringify(p)],{type:'application/json'}))
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  }
  function replace(value){
    Object.assign(p,value);persist();theme();settings(root,theme);toast('Local data updated')
  }
  $('[data-act="clear"]').onclick=()=>{
    if(confirm('Delete all study records and bookmarks here? Export first if you need a copy.'))
      replace({...fresh(),theme:p.theme,motion:p.motion,timed:p.timed})
  }
  $('#import').onchange=async e=>{
    const f=e.target.files[0];if(!f)return
    try{
      if(f.size>4000000)throw Error()
      const value=parse(await f.text())
      if(confirm('Replace your current progress and preferences with this backup?'))replace(value)
    }catch{$('#invalid').textContent='Could not import. Choose a valid Decode Lab v1 JSON backup under 4 MB.'}
    e.target.value=''
  }
}
const pages={
  about:['About Decode Lab','Jatin Kukreja created Decode Lab for students who want to understand the steps between a problem and its answer.',
    ['Learn in small steps','Read a Java example, change the input and pause where a value surprises you. The Data Lab also explores selected Python and SQL behavior.'],
    ['Creator',`Find Jatin on <a class="inline" href="${ig}">Instagram</a> or visit his <a class="inline" href="${github}">GitHub profile</a>.`]],
  privacy:['Privacy','Study without signing in. Decode Lab includes no analytics or advertising.',
    ['What stays here','This browser stores settings, completed and bookmarked topics, the most recent lesson, daily activity counts and scored question attempts in local storage. Clearing site data removes them. Export and reset controls are in Settings.'],
    ['Links and backups','Copied studio links can include the applied numeric example or a preset. Keep private data out of inputs. Anyone with a backup can read its study history. Opening an external link takes you to that site’s privacy policy.'],
    ['Hosting','The app does not send study data to a server. A future static host may receive standard page requests and keep access logs. URL fragments are handled in your browser.']],
  contribute:['Open source','Decode Lab is a Java-first learning site and a reusable, dependency-free trace player. The release candidate uses the MIT license for original code and content.',
    ['Add a topic','In a local copy, run npm run new -- my-topic. Edit the generated JSON, add a worked example, two hints per question and a real lab link. Move it from drafts into src/content, then validate, test and build.'],
    ['Add a visualizer','Start with examples/trace.mjs. Define bounded inputs and create one snapshot for each meaningful operation. Test empty input, duplicates, the final result and the visible code lines. The engine guide describes the full contract.'],
    ['Report a problem','The project repository, issues and releases are pending publication. Until then, save the topic link, input, step and expected result for a bug report. For a feature, describe a learning problem and one way to test a fix.'],
    ['Maintainer',`Visit <a class="inline" href="${github}">Jatin Kukreja’s GitHub profile</a>. The local source includes contribution guides, issue forms and a release checklist.`]],
  changelog:['Changelog','1.0.0-rc.1 · 19 December 2026 · local candidate',
    ['First complete learning path','Java foundations, sorting, recursion, data structures, trees, graphs and a small Data Lab. Includes editable traces, practice with hints, printable notes, local progress and JSON backups.'],
    ['Developer release','Decode Engine v1 exposes deterministic steps and a shared player. The public repository and live site are pending.']]
}
export function info(root,route){
  if(route==='roadmap'){
    root.innerHTML=wrap(`${heroTitle('Your learning path','Roadmap','Track your completed lessons and choose the next concept.')}<div class="timeline">
      ${tracks.map(t=>{
        const all=lessons.filter(l=>l.track===t)
        return `<section><h2>${esc(t)}</h2><progress aria-label="${esc(t)}" max="${all.length}" value="${all.filter(l=>p.done.includes(l.slug)).length}"></progress>${all.map(l=>link('learn/'+l.slug,l.title,p.done.includes(l.slug)?'CircleCheck':'CircleDot','line')).join('')}</section>`
      }).join('')}<section><div class="kicker">Planned</div><h2>Beyond the foundations</h2><p>Quicksort, heaps, advanced trees and dynamic programming. Later tracks will explore system design, machine learning, retrieval-augmented generation and large language models.</p></section></div>`)
    const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('readingNow',e.isIntersecting)),{rootMargin:'-12% 0px -32% 0px'})
    $$('.timeline section').forEach(el=>io.observe(el))
    return ()=>io.disconnect()
  }
  const [title,lead,...sections]=(Object.hasOwn(pages,route)&&pages[route])||['Page not found','This link does not match a published topic.']
  root.innerHTML=wrap(`<div class="prose">${heroTitle('Decode Lab',title,lead)}${sections.map(([h,body])=>`<section><h2>${h}</h2><p>${body}</p></section>`).join('')}${link('learn','Explore lessons','BookOpen','btn primary')}</div>`)
}

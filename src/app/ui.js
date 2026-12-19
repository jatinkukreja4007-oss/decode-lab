import { paths } from '../assets/icons.js'
import { lessons } from '../catalog.js'
import { fresh, parseProgress, dateKey, dailyIndex, stats } from './progress.js'
export {lessons,dateKey,stats,fresh}
export const $=s=>document.querySelector(s)
export const $$=s=>Array.from(document.querySelectorAll(s))
export const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
export const icon=(name,size=19)=>`<svg width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" fill="none" stroke-linecap="round" stroke-linejoin="round">${paths[name]||paths.CodeXml}</svg>`
export const tracks=[...new Set(lessons.map(l=>l.track))]
export const symbols=['CodeXml','ChartNoAxesColumn','Layers','Boxes','Network','Database']
export const find=slug=>lessons.find(l=>l.slug===slug)
export const bank=lessons.flatMap(l=>l.questions.map(q=>({...q,slug:l.slug})))
export const daily=()=>bank[dailyIndex(bank.length)]
export const key='decode-lab.v1'
export const parse=json=>parseProgress(json,lessons.map(l=>l.slug),bank.map(q=>q.id))
export const ig='https://www.instagram.com/decodewith.jatin/'
export const github='https://github.com/jatinkukreja4007-oss'
export const p=fresh()
try{const cached=localStorage.getItem(key);if(cached)Object.assign(p,parse(cached))}
catch{$('#warning').textContent='Could not load local progress. Check storage permissions or import a backup.'}
export function persist(activity=false){
  if(activity)p.activity[dateKey()]=(p.activity[dateKey()]||0)+1
  try{localStorage.setItem(key,JSON.stringify(p))}
  catch{$('#warning').textContent='Storage unavailable. Progress is temporary. Export a backup in Settings.'}
}
export function toast(text){
  $('#toast').textContent=text
  clearTimeout(toast.timer)
  toast.timer=setTimeout(()=>$('#toast').textContent='',2900)
}
export async function copy(value,label='Link'){
  try{await navigator.clipboard.writeText(value);toast(value.startsWith('#/')?'Local route copied':label+' copied')}
  catch{
    const t=document.createElement('textarea')
    t.value=value;document.body.append(t);t.select()
    const ok=document.execCommand('copy');t.remove()
    if(ok)toast(label+' copied')
    else window.prompt('Copy '+label.toLowerCase(),value)
  }
}
export const link=(href,text,sym='',style='btn')=>`<a class="${style}" href="#/${href}">${sym?icon(sym):''}${esc(text)}</a>`
export const button=(action,text,sym,cls='btn')=>`<button type="button" class="${cls}" data-act="${action}">${sym?icon(sym):''}${esc(text)}</button>`
export const ib=(action,sym,title)=>`<button type="button" class="ib" data-act="${action}" aria-label="${title}" title="${title}">${icon(sym,20)}</button>`
export const options=(pairs,selected='')=>pairs.map(it=>{
  const [v,t]=Array.isArray(it)?it:[it,it]
  return `<option value="${esc(v)}" ${v===selected?'selected':''}>${esc(t)}</option>`
}).join('')
export const select=(id,pairs,label,selected='')=>`<select id="${id}" aria-label="${label}">${options(pairs,selected)}</select>`
export const heroTitle=(label,title,sub='')=>`<div class="pagehead"><div class="kicker">${esc(label)}</div><h1>${esc(title)}</h1>${sub?`<p>${esc(sub)}</p>`:''}</div>`
export const wrap=html=>`<div class="wrap page">${html}</div>`
export const empty=(title,text)=>`<div class="empty"><h3>${esc(title)}</h3><p>${esc(text)}</p></div>`
export const tracker=l=>p.done.includes(l.slug)?icon('CircleCheck'):''
export const saveBtn=l=>button('save',p.saved.includes(l.slug)?'Bookmarked':'Bookmark','Bookmark','btn saved')
export const share=()=>button('share','Copy link','Link')
export const code=l=>`<div class="codebox"><div class="row between"><strong>${l.language}</strong>${button('copy','Copy code','Copy','textbtn')}</div><pre tabindex="0" aria-label="${l.language} example"><code>${l.code.split('\n').map((s,i)=>`<span data-line="${i+1}"><i aria-hidden="true">${i+1}</i>${esc(s)}</span>`).join('')}</code></pre></div>`
export const related=(l,exclude)=>`<div class="row related">${[['learn','Lesson','BookOpen'],['visualize','Visualize','CirclePlay'],['practice','Practice','Target'],['notes','Notes','FileText']].filter(([r])=>r!==exclude).map(([r,t,s])=>link(r+'/'+l.slug,t,s,'btn small')).join('')}</div>`
export function nextLesson(){
  return lessons.find(l=>!p.done.includes(l.slug)&&l.prerequisites.every(x=>p.done.includes(x)))||lessons.find(l=>!p.done.includes(l.slug))
}
export const crumbs=(route,label,l)=>`<div class="row crumbs">${link(route,label,'','inline')}${icon('ChevronRight',15)}${esc(l.track)}</div>`
export const trackIcon=l=>symbols[tracks.indexOf(l.track)]||'Layers'
export function listen(el,event,fn){
  el.addEventListener(event,fn)
  return ()=>el.removeEventListener(event,fn)
}

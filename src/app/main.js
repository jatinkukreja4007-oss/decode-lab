import { $, $$, icon, ib, link, p, persist, find, ig, github } from './ui.js'
import { home } from './home.js'

const root=$('#app')
const media=matchMedia('(prefers-reduced-motion: reduce)')
const nav=[['','Home'],['learn','Learn'],['visualize','Visualize'],['practice','Practice'],['notes','Notes']]
const logo=`<a href="#/" class="logo"><img src="${window.localIcon||'./icon.svg'}" alt="" width="40" height="40">Decode Lab</a>`
let cleanup,revision=0
function theme(){
  const el=document.documentElement
  el.dataset.theme=p.theme
  el.classList.toggle('reduce',p.motion==='reduce'||(p.motion==='system'&&media.matches))
  const btn=$('[data-act="theme"]')
  const dark=p.theme==='forest'
  btn.innerHTML=icon(dark?'Sun':'Moon',21);btn.title=dark?'Use light theme':'Use dark theme'
  btn.setAttribute('aria-label',btn.title)
  if($('#theme'))$('#theme').value=p.theme
}
function header(page){
  $('header').innerHTML=`<div class="wrap barhead">${logo}<nav id="nav" aria-label="Main">${nav.map(([path,title])=>`<a href="#/${path}" ${path===page?'aria-current="page"':''}>${title}</a>`).join('')}<div class="mobilelinks">${link('progress','My Progress','ChartNoAxesColumn','')}${link('settings','Settings','Settings','')}${link('contribute','Open source','GitBranch','')}</div></nav>
    <div class="right">${ib('theme','Sun','Theme')}${link('progress','My Progress','ChartNoAxesColumn','btn progresslink')}
    <button class="ib hamburger" aria-expanded="false" aria-controls="nav" aria-label="Menu">${icon('Menu',24)}</button></div></div>`
  function menu(open){
    $('#nav').classList.toggle('open',open)
    $('.hamburger').setAttribute('aria-expanded',String(open))
    $('.hamburger').innerHTML=icon(open?'X':'Menu',24)
  }
  $('.hamburger').onclick=()=>{
    const show=!$('#nav').classList.contains('open');menu(show)
    if(show)$('#nav a').focus()
  }
  $$('#nav a').forEach(a=>a.onclick=()=>menu(false))
  document.onkeydown=e=>{if(e.key==='Escape'&&$('#nav.open')){menu(false);$('.hamburger').focus()}}
  document.onclick=e=>{if(!e.composedPath().includes($('header')))menu(false)}
  $('header').onfocusout=e=>{if(e.relatedTarget&&!$('header').contains(e.relatedTarget))menu(false)}
  $('[data-act="theme"]').onclick=()=>{p.theme=p.theme==='forest'?'sand':'forest';persist();theme()}
  theme()
}
$('footer').innerHTML=`<div class="wrap foot"><div>${logo}<p>by <a href="${ig}">decodewith.jatin</a></p></div>
  <div>${link('about','About Jatin','','')}${link('roadmap','Roadmap','','')}${link('contribute','Open source','','')}</div>
  <div>${link('changelog','Changelog','','')}${link('privacy','Privacy','','')}${link('settings','Accessibility & settings','','')}</div>
  <div><a href="${github}">GitHub</a><a href="${ig}">Instagram</a>${link('visualize?track=Data%20Lab','Data Lab','','')}</div></div>`
async function render(){
  const current=++revision
  cleanup?.();cleanup=undefined
  let [path,query]=location.hash.replace(/^#\/?/,'').split('?')
  const [page,slug,extra]=path.split('/')
  const lesson=find(slug),params=new URLSearchParams(query)
  const invalid=extra!==undefined||(slug&&!lesson)||slug&&!['learn','practice','visualize','notes'].includes(page)
  header(page)
  root.replaceChildren()
  if(!page&&!invalid)cleanup=home(root)
  else if(!invalid&&['learn','notes','practice','visualize'].includes(page)){
    if(page==='visualize'&&lesson){
      const {studio}=await import('./studio.js')
      if(current!==revision)return
      cleanup=studio(root,lesson,params)
    }else{
      const {practice,directory,article}=await import('./learn.js')
      if(current!==revision)return
      if(page==='practice')cleanup=practice(root,lesson,params)
      else if(lesson)cleanup=article(root,lesson,page==='notes')
      else directory(root,page,params)
    }
  }else{
    const {settings,progress,info}=await import('./personal.js')
    if(current!==revision)return
    if(page==='settings'&&!invalid)settings(root,theme)
    else if(page==='progress'&&!invalid)progress(root)
    else cleanup=info(root,invalid?'404':page)
  }
  document.title=(lesson?lesson.title+' · ':'')+(page?$('h1').textContent:'Don’t memorize. Decode.')+' | Decode Lab'
  if(lesson&&page!=='practice')document.title=lesson.title+' · '+(page==='visualize'?'Visualizer':page==='learn'?'Lesson':'Notes')+' | Decode Lab'
  $('meta[name=description]').content=lesson?.outcome||'Learn algorithms and data skills with interactive traces, practice and revision notes by decodewith.jatin.'
  root.focus({preventScroll:true});scrollTo({top:0,behavior:'instant'})
}
media.addEventListener('change',theme)
$('.skip').onclick=e=>{e.preventDefault();root.focus()}
window.addEventListener('hashchange',()=>{
  if(document.startViewTransition && $('.keycap:focus') && !document.documentElement.classList.contains('reduce')){
    document.startViewTransition(render)
  }else render()
})
render()

export type Progress = {
  version:1
  theme:'forest'|'sand'
  motion:'system'|'reduce'|'full'
  timed:boolean
  done:string[]
  saved:string[]
  last:string
  attempts:{id:string,correct:boolean,date:string}[]
  activity:Record<string,number>
}
export function fresh():Progress {
  return {version:1,theme:'forest',motion:'system',timed:false,done:[],saved:[],last:'',attempts:[],activity:{}}
}
export function dateKey(offset=0,now=new Date()){
  const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+offset,12)
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
export function dailyIndex(length:number,now=new Date()){
  return Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000)%length
}
export function stats(p:Progress,now=new Date()){
  const attempted=new Set<string>(),solved=new Set<string>(),review=new Set<string>()
  let correct=0
  for(const a of p.attempts){
    attempted.add(a.id)
    if(a.correct){correct++;solved.add(a.id);review.delete(a.id)}
    else review.add(a.id)
  }
  let streak=0
  const start=p.activity[dateKey(0,now)]?0:-1
  while(p.activity[dateKey(start-streak,now)])streak++
  return {attempted,solved,review,correct,accuracy:p.attempts.length?Math.round(correct*100/p.attempts.length):null,streak}
}
export function parseProgress(json:string,slugs:string[],ids:string[]):Progress{
  if(json.length>4000000)throw Error('Backup exceeds 4 MB.')
  const p:Progress=JSON.parse(json)
  const date=(s:string)=>/^20\d\d-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s
  const list=(a:string[])=>Array.isArray(a)&&new Set(a).size===a.length&&a.every(x=>slugs.includes(x))
  if(!p || p.version!==1||!['forest','sand'].includes(p.theme)||!['system','full','reduce'].includes(p.motion)
    ||typeof p.timed!=='boolean'||!list(p.saved)||!list(p.done)||!(p.last===''||slugs.includes(p.last))
    ||!Array.isArray(p.attempts)||!p.attempts.every(a=>a&&ids.includes(a.id)&&typeof a.correct==='boolean'&&date(a.date))
    ||!p.activity||typeof p.activity!=='object'||Array.isArray(p.activity)
    ||!Object.entries(p.activity).every(([k,v])=>date(k)&&Number.isSafeInteger(v)&&v>0))
    throw Error('Invalid version 1 progress data.')
  return {version:1,theme:p.theme,motion:p.motion,timed:p.timed,done:p.done,saved:p.saved,last:p.last,
    attempts:p.attempts.map(({id,correct,date})=>({id,correct,date})),activity:p.activity}
}

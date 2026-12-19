// Parallel projection. The tray, slot positions and active column geometry share the same axes.
const path=(d,fill,extras='')=>`<path d="${d}" fill="${fill}" ${extras}/>`
const gradient=(id,a,b,c)=>`<linearGradient id="${id}" x2=".8" y2="1"><stop stop-color="${a}"/><stop offset=".6" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`
const rim='M32 266L442 166Q447 165 453 168L586 241Q596 247 586 251L176 351Q170 353 163 349L32 276Q22 270 32 266Z'
export function machine(){
  return `<svg class="machine" viewBox="0 0 620 433" role="img" aria-label="Five numbered blocks on a sorting machine. Purple blocks mark the current comparison.">
  <defs>
    ${gradient('stone','#fff9e9','#eddfc5','#c5b399')}
    ${gradient('edge','#d8c5a3','#bcac8f','#948575')}
    ${gradient('cap','#fffef1','#fff5dc','#f5e9cf')}
    ${gradient('active','#bb95ff','#9565fa','#6c35ce')}
    ${gradient('litEdge','#9161e6','#7143c2','#52279b')}
    ${gradient('litCap','#eadbff','#c9aaff','#aa86ff')}
    ${gradient('steel','#577966','#375947','#193729')}
    ${gradient('case','#365843','#193525','#10251c')}
    ${gradient('board','#527960','#305441','#234234')}
    <filter id="haze" x="-.5" y="-.5" width="2" height="2"><feGaussianBlur stdDeviation="9"/></filter>
    <filter id="lit" x="-.5" y="-.5" width="2" height="2"><feGaussianBlur stdDeviation="3"/></filter>
    <pattern id="grain" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".65" fill="#0c1611" opacity=".18"/></pattern>
    <marker id="head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M1 1L9 5 1 9" fill="none" stroke="#c5a4ff" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></marker>
  </defs>
  <g stroke="#a9c8ab" stroke-width="1" opacity=".46" fill="none" stroke-dasharray="4 6">
    <path d="M3 230L305 157 456 241 618 202M60 371L590 242M133 419L613 302M41 181L288 319M437 150L612 248"/>
  </g>
  <g fill="#c9b2ff">${[[16,227],[60,371],[584,209],[511,327],[437,150]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.2"/>`).join('')}</g>
  ${path(rim,'#060f0a','transform="translate(3,58)" filter="url(#haze)" opacity=".7"')}
  ${path(rim,'#8b5cf6','transform="translate(0,39)" filter="url(#haze)" opacity=".4"')}
  ${[45,39,32,27,20,13,8,4,0].map((y,i)=>path(rim,['#0b2017','url(#steel)','#13291e','#a07aff','#602ab9','#142e22','#253e34','#70917a','url(#board)'][i],`transform="translate(0,${y})"`)).join('')}
  ${path('M27 270L27 286Q27 290 33 293L164 366Q170 369 176 367L587 267Q593 265 591 245L585 251 174 351 164 350 32 276Z','url(#case)')}
  ${path('M31 294L164 368Q170 371 176 369L589 269','none','stroke="#c49aff" stroke-width="2"')}
  ${path('M31 294L164 368Q170 371 176 369L589 269','none','stroke="#9f66fa" stroke-width="7" filter="url(#lit)"')}
  <g transform="translate(193 356) skewY(-13.65)">${Array.from({length:34},(_,i)=>`<rect x="${i*5}" width="2.2" height="8" rx="1" fill="#091f15"/>`).join('')}
  <text x="223" y="8" font-size="11" fill="#d9d5bb" font-family="DM Mono,monospace" letter-spacing="2">D E C O D E</text>
  ${[0,1,2].map(i=>`<rect x="${347+i*11}" width="7" height="6" rx="2" fill="${i===0?'#af88ff':'#e8dcc4'}"/>`).join('')}</g>
  <g transform="translate(46 290) skewY(29)">${[0,1,2,3,4,5].map(i=>`<rect x="${i*7}" width="4" height="7" rx="1" fill="${i<3?'#bea0ff':'#0d2216'}"/>`).join('')}</g>
  ${path('M48 271L447 175 572 246 171 341Z','none','stroke="#9db399" opacity=".7"')}
  ${path('M69 265L457 172 562 231 172 326Z','#132a20','opacity=".6"')}
  ${[[62,272],[170,335],[564,245],[448,178]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="5" ry="2.7" fill="#0c271a" stroke="#86a28b"/>`).join('')}
  <g id="columns"></g><g id="arcs"></g>
  </svg>`
}
export function drawMachine(svg,step,animate){
  const {values,focus}=step.state
  const columns=svg.querySelector('#columns')
  const points=[]
  const used=new Set()
  const prior=[...columns.children]
  values.forEach((v,i)=>{
    const lit=focus.includes(i)
    const x=137+78*i, y=309-19*i,h=46+v*16
    points.push([x+15,y-h-19])
    let g=prior.find(el=>+el.dataset.v===v&&!used.has(el))
    if(!g){
      g=document.createElementNS('http://www.w3.org/2000/svg','g')
      g.dataset.v=v
    }
    used.add(g)
    const dx=Number(g.dataset.x??x)-x,dy=Number(g.dataset.y??y)-y
    g.dataset.x=x;g.dataset.y=y
    g.setAttribute('transform',`translate(${x} ${y})`)
    const face=`M0 -${h}l64 -15.5v${h-5}q0 5 -5 6l-54 13q-5 1 -5 -4Z`
    g.innerHTML=`<g class="bar" style="--i:${i}">
    ${path('M-55 -25L12 -42 81 -12 0 9Z',lit?'#9a64fe':'#071b11','filter="url(#haze)" opacity=".85"')}
    ${path(`M0 -${h}l-34 -19v${h-6}q0 5 5 8l29 17Z`,lit?'url(#litEdge)':'url(#edge)')}
    ${path(face,lit?'url(#active)':'url(#stone)')}
    ${path(face,'url(#grain)','opacity=".34"')}
    <g transform="translate(0 -${h})">
      ${path('M0 0l-34 -19 64 -15.5 34 19Z',lit?'url(#litCap)':'url(#cap)','stroke="#fffbed" stroke-width="1.4" stroke-linejoin="round"')}
      ${path('M-22 -19L28 -30 52 -15 2 -4Z','none',`stroke="${lit?'#9460ef':'#d0bea1'}" stroke-width="1.1" opacity=".65"`)}
      <text transform="translate(32 39) skewY(-13.7)" font-family="Space Grotesk,sans-serif" font-weight="700" text-anchor="middle" font-size="32" fill="${lit?'#fff9f1':'#253f30'}">${v}</text>
    </g>
    ${path(`M1 -${h-1}V-4`,'none','stroke="#fff" opacity=".5"')}
    <g transform="translate(13 -16) skewY(-13.7)">${Array.from({length:8},(_,j)=>`<rect x="${5*j}" y="0" width="2" height="6" rx="1" fill="${lit?'#ebdbff':'#927c64'}" opacity=".6"/>`).join('')}</g></g>`
    columns.prepend(g)
    if(dx&&animate)g.animate([{transform:`translate(${x+dx}px,${y+dy}px)`},{transform:`translate(${x+dx/2}px,${y+dy/2-22}px)`},{transform:`translate(${x}px,${y}px)`}],{duration:450,easing:'cubic-bezier(.2,.7,.25,1)'})
  })
  prior.filter(g=>!used.has(g)).forEach(g=>g.remove())
  let arc=''
  if(focus.length===2&&focus[0]!==focus[1]){
    const [x,y]=points[Math.min(...focus)], [u,v]=points[Math.max(...focus)]
    const top=Math.max(7,Math.min(y,v)-64)
    arc=path(`M${x} ${y-13} C${x-1} ${top} ${u} ${top} ${u} ${v-14}`,'none','stroke="#c5a4ff" stroke-width="3.4" marker-end="url(#head)" marker-start="url(#head)"')
  }
  svg.querySelector('#arcs').innerHTML=arc
}
// Small isometric diagrams for curriculum folders.
export function drawing(i){
  const colors=[['#f3e9d4','#b9a789','#d5c5a8'],['#c8acf9','#754bc6','#996bf4'],['#94c4a2','#406c51','#5e9270']]
  function block(x,y,w,h,k){
    const [top,left,right]=colors[k]
    return `<g transform="translate(${x} ${y})">${path(`M0 0l${-w} ${-w/2}v${-h}L0 -${h}Z`,left)}${path(`M0 0l${w} ${-w/2}v${-h}L0 -${h}Z`,right)}${path(`M0 -${h}l${-w} ${-w/2} ${w} ${-w/2} ${w} ${w/2}Z`,top)}</g>`
  }
  const art=[
    block(60,109,47,13,2)+block(60,91,47,13,1)+block(60,73,47,16,0)+'<text transform="matrix(1,-.5,1,.5,39,41)" font-size="22" font-weight="bold" fill="#244232">&lt;/&gt;</text>',
    [0,1,2,3].map(j=>block(30+j*20,109-10*j,17,15+j*12,j===2?1:0)).join(''),
    [0,1,2,3].map(j=>block(60,112-22*j,42-j*6,13,j%2)).join(''),
    block(60,83,23,22,2)+block(34,96,23,22,0)+block(86,96,23,22,1)+block(60,109,23,22,2)+block(60,61,23,22,1),
    '<path d="M20 93L60 38 100 93M60 38V103" stroke="#91a28e" stroke-width="4" fill="none"/>'+block(60,48,20,18,1)+[20,60,100].map(x=>block(x,x===60?110:92,17,17,0)).join(''),
    [90,65,40].map((y,j)=>`<path d="M18 ${y}v14a42 14 0 0 0 84 0v-14" fill="${colors[j][2]}"/><ellipse cx="60" cy="${y}" rx="42" ry="14" fill="${colors[j][0]}"/>`).join('')
  ]
  return `<svg class="art" aria-hidden="true" viewBox="0 0 120 120">${art[i%6]}</svg>`
}

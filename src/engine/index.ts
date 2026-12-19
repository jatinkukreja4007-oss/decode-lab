/** Decode Engine v1. Pure traces and a player with no UI or storage dependencies. */
export const version = 1
export type Atom = string | number
export type Vars = Record<string, Atom>
export interface Frame {
  values: Atom[]
  focus: number[]
  stack: string[]
  map: Record<string, Atom>
  links: [number,number][]
  marks: Record<string,number>
  visited: number[]
  result: string
}
export type Step = Readonly<{
  line: number
  operation: string
  explanation: string
  variables: Vars
  state: Frame
}>
export interface Trace {
  readonly version: 1
  readonly id: string
  readonly input: string
  readonly steps: readonly Step[]
}
function freeze<T>(value:T): T {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(freeze)
    Object.freeze(value)
  }
  return value
}
export function integer(x:string, min=-99, max=99):number {
  if (!/^-?\d+$/.test(x.trim()) || +x < min || +x > max)
    throw Error('Enter a whole number from '+min+' to '+max+'.')
  return Number(x) || 0
}
function list(x:string,max=12) {
  if (!x.trim()) return []
  const parts=x.split(',')
  if(parts.length>max) throw Error('Use at most '+max+' numbers.')
  return parts.map(t=>integer(t))
}
function requireInput(ok:boolean,message:string){
  if(!ok) throw Error(message)
}
export function trace(id:string, input:string): Trace {
  requireInput(typeof input==='string' && input.length<=160,'Limit the input to 160 characters.')
  const parts=input.split(';').map(s=>s.trim())
  const [raw,arg='',opt='']=parts
  const fields=['linked','numpy','bfs','dfs'].includes(id)?3:
    ['linear','binary','two-sum','growth','recursion','pandas','gcd'].includes(id)?2:1
  requireInput(parts.length===fields,'Expected '+fields+' field(s). Use the format shown below the input.')
  const state:Frame={values:[],focus:[],stack:[],map:{},links:[],marks:{},visited:[],result:''}
  const steps:Step[]=[]
  function emit(line:number,operation:string,explanation:string,variables:Vars={},focus:number[]=[]) {
    state.focus=focus
    steps.push(freeze(structuredClone({line,operation,explanation,variables,state})))
  }
  function finish(line:number,value:Atom,why:string) {
    state.result=String(value)
    emit(line,'Return',why,{},state.focus)
  }
  const show=(a:Atom[])=>'['+a.join(', ')+']'
  const isSort=['bubble','selection','insertion','merge'].includes(id)
  if (isSort || ['linear','binary','frequency','two-sum','linked','numpy','sql','tree','arrays'].includes(id)){
    const a=list(raw,id==='tree'?9:12)
    state.values=a
    const n=a.length
    if(isSort){
      function swap(i:number,j:number,line:number) {
        const why='Exchange '+a[i]+' and '+a[j]+'.'
        ;[a[i],a[j]]=[a[j],a[i]]
        emit(line,'Swap',why,{i,j},[i,j])
      }
      if(id==='bubble'){
        for(let end=n-1;end>0;end--){
          let changed=false
          for(let j=0;j<end;j++){
            emit(4,'Compare',a[j]+' > '+a[j+1]+'? '+(a[j]>a[j+1]?'Swap this pair.':'Keep this order.'),{j,end},[j,j+1])
            if(a[j]>a[j+1]) { swap(j,j+1,5);changed=true }
          }
          emit(8,'Pass',changed?'The largest remaining value reached index '+end+'.':'No swaps. The entire array is sorted.',{end},[end])
          if(!changed) break
        }
      } else if(id==='selection'){
        for(let i=0;i<n-1;i++){
          let m=i
          for(let j=i+1;j<n;j++){
            const prev=m
            if(a[j]<a[m]) m=j
            emit(5,'Compare','Compare '+a[j]+' with '+a[prev]+'. Minimum so far is '+a[m]+'.',{i,j,min:m},[j,m])
          }
          if(i!==m) swap(i,m,6)
        }
      } else if(id==='insertion'){
        for(let i=1;i<n;i++){
          const key=a[i]
          let j=i-1
          emit(3,'Lift','Hold '+key+' outside the sorted prefix.',{i,j,key},[i])
          while(j>=0 && a[j]>key){
            a[j+1]=a[j]
            emit(5,'Shift','Move '+a[j]+' right to make room.',{j,key},[j,j+1])
            j--
          }
          a[j+1]=key
          emit(7,'Insert','Place the key just after the last smaller or equal value.',{key,index:j+1},[j+1])
        }
      } else {
        function sort(l:number,r:number){
          if(r-l<2) return
          const m=Math.floor((l+r)/2)
          state.stack.push('sort('+l+', '+r+')')
          emit(4,'Divide','Split the half-open range at '+m+'.',{l,m,r},[l,r-1])
          sort(l,m)
          sort(m,r)
          const b=a.slice(l,r)
          let i=0,j=m-l
          for(let k=l;k<r;k++){
            const left=i<m-l && (j>=b.length || b[i]<=b[j])
            a[k]=left?b[i++]:b[j++]
            emit(9,'Merge','Write '+a[k]+' from the '+(left?'left':'right')+' run. Left wins ties.',{k,buffer:show(b)},[k])
          }
          state.stack.pop()
        }
        sort(0,n)
      }
      state.focus=[]
      finish(({bubble:10,selection:8,insertion:9,merge:11} as Record<string,number>)[id],show(a),'All values are in nondecreasing order.')
    } else if (id==='linear' || id==='binary'){
      const target=integer(arg)
      const binary=id==='binary'
      if(binary) requireInput(a.every((v,i)=>!i || v>=a[i-1]),'Binary search needs sorted input. Arrange numbers in ascending order.')
      let low=0,high=n-1,found=-1
      while(low<=high){
        const mid=binary?Math.floor((low+high)/2):low
        state.marks=binary?{low,mid,high}:{i:mid}
        emit(binary?4:3,'Compare','Compare '+a[mid]+' with target '+target+'.',{...state.marks,target},[mid])
        if(a[mid]===target) {found=mid;break}
        if(!binary || a[mid]<target) low=mid+1
        else high=mid-1
        if(binary) {
          state.marks=low<=high?{low,high}:{}
          emit(a[mid]<target?6:7,'Narrow',a[mid]<target?'Discard through mid.':'Discard from mid onward.',{low,high})
        }
      }
      if(found<0){state.focus=[];state.marks={}}
      finish(found>=0?(binary?5:3):(binary?9:4),found,found>=0?'Target found at index '+found+'.':'No candidates remain. Return −1.')
    } else if(id==='frequency'||id==='two-sum'){
      const pair=id==='two-sum', target=pair?integer(arg,-198,198):0
      let result=''
      for(let i=0;i<n;i++){
        const v=a[i],need=target-v
        if(pair){
          emit(4,'Look up','Is '+need+' stored at an earlier index?',{i,need},[i])
          if(Object.hasOwn(state.map,need)){
            const j=Number(state.map[need])
            state.focus=[j,i];result=show([j,i]);break
          }
          state.map[v]??=i
        } else state.map[v]=Number(state.map[v]??0)+1
        emit(pair?7:4,'Store',pair?'Keep the earliest index for '+v+'.':'Increment the count of '+v+'.',{i,value:v},[i])
      }
      finish(pair?(result?6:9):5,pair?result||'[]':JSON.stringify(state.map),pair?(result?'Two different positions make the target.':'No pair reaches the target.'):'Counts are keyed by value. Map order is irrelevant.')
    } else if(id==='arrays'){
      let sum=0
      a.forEach((v,i)=>{sum+=v;emit(4,'Accumulate','Add '+v+' to the running total.',{i,sum},[i])})
      finish(5,sum,'Every position contributed exactly once.')
    } else if(id==='linked'){
      const at=integer(arg,0,n), value=integer(opt)
      const chain=()=>a.slice(1).map((_,i):[number,number]=>[i,i+1])
      state.links=chain()
      for(let i=0;i<at;i++) emit(6,'Traverse','Advance to the predecessor at index '+i+'.',{i},[i])
      state.map={'new.next':at===n?'null':'old node '+at}
      emit(8,'Connect','Save the old suffix as the new node’s next link.',{at,value},at<n?[at]:[])
      a.splice(at,0,value); state.links=chain();state.map={}
      emit(9,'Insert','Point the predecessor to the new node. The dummy head handles index zero.',{at,value},[at])
      finish(10,show(a),'Return the chain after the dummy head.')
    } else if(id==='tree'){
      const order:number[]=[]
      state.links=a.slice(1).map((_,i)=>[Math.floor(i/2),i+1])
      function walk(i:number){
        if(i>=n) return
        state.stack.push('visit('+i+')')
        emit(3,'Push','Descend into the left subtree.',{i},[i])
        walk(2*i+1)
        order.push(a[i]);state.visited.push(i);state.result=show(order)
        emit(4,'Visit','Emit the parent between its children.',{i},[i])
        walk(2*i+2)
        state.stack.pop()
        emit(5,'Pop','Both children are complete.',{i},[i])
      }
      walk(0);finish(6,show(order),'Inorder visits left, node, then right.')
    } else if(id==='numpy'){
      if(arg==='index'){
        requireInput(n>0,'A scalar index needs a nonempty array.')
        const position=integer(opt,-n,n-1)
        const i=position<0?n+position:position
        state.marks={i}
        emit(2,'Normalize','Add the length to a negative scalar index.',{position,i},[i])
        finish(4,a[i],'A scalar index selects one number.')
      } else {
      const start=integer(arg,-24,24),stop=integer(opt,-24,24)
      const norm=(x:number)=>Math.min(n,Math.max(0,x<0?n+x:x))
      emit(2,'Normalize','Count negative offsets from the end, then clip to bounds.',{start:norm(start),stop:norm(stop)})
      const out=a.slice(start,stop)
      emit(3,'Slice','Include the start and exclude the stop.',{length:out.length},out.map((_,i)=>norm(start)+i))
      finish(3,show(out),'A unit-stride slice can be empty.')
      }
    } else if(id==='sql'){
      const distinct=[...new Set(a)].sort((x,y)=>y-x)
      state.map={Distinct:show(distinct)}
      emit(2,'Distinct','Collapse equal non-null salaries into one rank.',{},a.map((_,i)=>i).filter(i=>a.indexOf(a[i])===i))
      emit(3,'Rank','Sort descending and skip the largest distinct salary.',{},a.map((_,i)=>i).filter(i=>a[i]===distinct[1]))
      finish(1,distinct[1]??'NULL',distinct.length<2?'The scalar subquery has no second row.':'All highlighted rows share rank two.')
    }
  } else if(id==='digits'){
    let x=integer(raw,-2147483648,2147483647), rev=0
    const original=x
    do{
      const digit=x%10
      state.values.push(digit)
      emit(4,'Extract','Java remainder keeps the sign of the dividend.',{x,digit},[state.values.length-1])
      rev=rev*10+digit;x=Math.trunc(x/10)
      emit(5,'Append','Shift the accumulator one decimal place and append '+digit+'.',{rev,x},[state.values.length-1])
    }while(x)
    const overflow=rev>2147483647||rev< -2147483648
    state.map={'Palindrome':original>=0&&original===rev?'yes':'no','Overflow':overflow?'yes':'no'}
    finish(7,overflow?0:rev,overflow?'The reversed value cannot fit in int. Return the sentinel 0.':'The long accumulator fits in a signed int.')
  } else if(id==='gcd'){
    let a=Math.abs(integer(raw,-9999,9999)),b=Math.abs(integer(arg,-9999,9999))
    while(b){
      const r=a%b
      state.values=[a,b,r]
      emit(4,'Remainder','Common divisors are unchanged by replacing the larger problem with (b, a % b).',{a,b,r},[2])
      a=b;b=r
    }
    finish(7,a,'The second value is zero. Return the first.')
  } else if(id==='divisors'){
    const n=integer(raw,1,400)
    for(let i=1;i*i<=n;i++){
      if(n%i===0){state.values.push(i);if(i*i!==n) state.values.push(n/i)}
      emit(n%i===0?5:4,'Test',n%i===0?'Record the pair, counting a square root once.':'There is a remainder. Skip this candidate.',{n,i,count:state.values.length})
    }
    state.map={Prime:state.values.length===2?'yes':'no'}
    finish(8,show(state.values),'Exactly two positive divisors means prime.')
  } else if(['recursion','factorial','fibonacci','growth','subsets'].includes(id)){
    const growth=id==='growth'
    const n=integer(raw,0,id==='subsets'?4:growth?8:id==='fibonacci'?7:10)
    if(growth){
      requireInput(['sequential','nested','halving','branching'].includes(arg),'Choose sequential, nested, halving or branching.')
      state.map={'2n':2*n,'n²':n*n,'Halves':n?Math.floor(Math.log2(n))+1:0,'Leaves':2**n}
      let count=0
      function tick(line:number,vars:Vars){
        count++;state.values=[count]
        emit(line,'Count','One more unit of work for '+arg+'.',{...vars,count},[0])
      }
      if(arg==='sequential'){
        for(let i=0;i<n;i++) tick(4,{i})
        for(let j=0;j<n;j++) tick(5,{j})
      } else if(arg==='nested'){
        for(let i=0;i<n;i++) for(let j=0;j<n;j++) tick(8,{i,j})
      } else if(arg==='halving'){
        for(let i=n;i>0;i=Math.floor(i/2)) tick(10,{i})
      } else {
        function fork(k:number){
          state.stack.push('f('+k+')')
          if(!k) tick(12,{k})
          else {fork(k-1);fork(k-1)}
          state.stack.pop()
        }
        fork(n)
      }
      finish(arg==='branching'?13:14,count,'Counts compare these specific loop bodies and recursion leaves.')
    } else if(id==='subsets'){
      const out:string[]=[]
      function visit(i:number){
        emit(2,'Choose','Decide whether to include the next number.',{i,n})
        if(i===n){
          out.push(show(state.values));state.result=out.join(' ')
          emit(3,'Emit','Copy this subset before the path changes.',{i});return
        }
        visit(i+1)
        state.values.push(i+1);emit(7,'Include','Take '+(i+1)+' and explore.',{i})
        visit(i+1)
        state.values.pop();emit(9,'Undo','Remove the last choice to restore the caller’s path.',{i})
      }
      visit(0);finish(10,out.join(' '),'Each include / skip sequence is unique.')
    } else {
      const print=id==='recursion',fib=id==='fibonacci'
      if(print) requireInput(['before','after'].includes(arg),'Use before or after.')
      function call(k:number):number {
        state.stack.push((print?'print':fib?'fib':'fact')+'('+k+')')
        emit(1,'Push','A new call gets its own local n.',{n:k})
        const base=k<=(print?0:1)
        let v=fib?k:1
        if(base) emit(2,'Base case','Stop descending. This frame needs no more calls.',{n:k})
        else if(print){
          if(arg==='before'){state.values.push(k);state.result=show(state.values);emit(3,'Print','Emit before the next call.',{n:k})}
          call(k-1)
          if(arg==='after'){state.values.push(k);state.result=show(state.values);emit(5,'Print','The child returned. Emit the saved n.',{n:k})}
        } else {
          const left=call(k-1)
          if(fib) emit(4,'Resume','Keep the left result while evaluating the right branch.',{n:k,left})
          v=fib?left+call(k-2):k*left
          state.values=[v]
        }
        state.stack.pop()
        emit(base?2:print?6:fib?5:4,'Pop',print?'Return control to the caller.':'Return '+v+' to the caller.',print?{n:k}:{n:k,value:v})
        return v
      }
      const v=call(n)
      finish(print?6:n<2?2:fib?5:4,print?show(state.values):v,'The outer call has returned. The stack is empty.')
    }
  } else if(id==='stack'||id==='queue'){
    const stack=id==='stack', removed:Atom[]=[]
    const ops=raw?raw.split(',').map(x=>x.trim()):[]
    requireInput(ops.length<=12,'Enter at most 12 operations.')
    for(const token of ops){
      if(token==='out'){
        if(!state.values.length) {
          emit(5,'Empty','Nothing to remove. Skip this operation.')
          continue
        }
        const v=(stack?state.values.pop():state.values.shift())!
        removed.push(v);state.result=show(removed)
        emit(6,stack?'Pop':'Dequeue','Remove '+v+' from the '+(stack?'top.':'front.'),{removed:v})
      }else{
        const v=integer(token)
        state.values.push(v)
        emit(4,stack?'Push':'Enqueue','Add '+v+' at the '+(stack?'top.':'back.'),{size:state.values.length},[state.values.length-1])
      }
    }
    finish(8,show(removed),'Removed values are listed in removal order.')
  } else if(id==='bfs'||id==='dfs'){
    const n=integer(raw,1,8),start=integer(opt,0,n-1)
    const graph:number[][]=Array.from({length:n},()=>[])
    state.values=graph.map((_,i)=>i)
    for(const edge of arg?arg.split(','):[]){
      requireInput(/^\s*\d-\d\s*$/.test(edge),'Write edges like 0-1, 1-2.')
      const [a,b]=edge.split('-').map(x=>integer(x,0,n-1))
      requireInput(a!==b&&!graph[a].includes(b),'Use distinct undirected edges without self-loops.')
      graph[a].push(b);graph[b].push(a);state.links.push([a,b])
    }
    const seen=new Set<number>()
    if(id==='bfs'){
      const q=[start];seen.add(start);state.stack=q.map(String)
      emit(3,'Enqueue','Mark the source before adding it to the queue.',{start},[start])
      while(q.length){
        const v=q.shift()!
        state.visited.push(v);state.stack=q.map(String)
        emit(5,'Visit','Remove the oldest waiting vertex.',{v},[v])
        for(const w of graph[v]) if(!seen.has(w)){
          seen.add(w);q.push(w);state.stack=q.map(String)
          emit(7,'Discover','Mark '+w+' now so no other parent enqueues it.',{v,w},[w])
        }
      }
    } else {
      function walk(v:number){
        if(seen.has(v))return
        seen.add(v);state.visited.push(v);state.stack.push(String(v))
        emit(3,'Visit','Mark this vertex before following an edge.',{v},[v])
        for(const w of graph[v]) walk(w)
        state.stack.pop()
        emit(5,'Backtrack','No unvisited neighbors remain here.',{v},[v])
      }
      walk(start)
    }
    finish(id==='dfs'?5:9,show(state.visited),seen.size<n?'Disconnected vertices need another start.':'Every vertex was reachable from the source.')
  } else if(id==='pandas'){
    const labels=['A','C','F','K'],scores=[12,30,18,42]
    requireInput(['loc','iloc'].includes(raw),'Use loc or iloc.')
    const i=raw==='loc'?labels.indexOf(arg):integer(arg,-4,3)
    requireInput(raw!=='loc'||i>=0,'Choose a row label A, C, F or K.')
    const pos=i<0?i+4:i
    state.values=scores
    emit(2,'Index','The labels have gaps. Positions still run from zero to three.')
    emit(raw==='loc'?3:4,'Select',raw==='loc'?'Match the exact label.':'Count by position, using the end for negative positions.',{label:labels[pos],position:pos},[pos])
    finish(raw==='loc'?3:4,scores[pos],'Read the score from the selected row.')
  } else throw Error('Unknown simulation.')
  return freeze({version,id,input,steps})
}

export class Player {
  index=0
  rate=1
  timer: ReturnType<typeof setTimeout>|undefined
  readonly tape:Trace
  readonly onChange:(p:Player)=>void
  constructor(tape:Trace,onChange:(p:Player)=>void=()=>{}){
    if(!tape.steps.length)throw Error('Trace must have steps.')
    this.tape=tape
    this.onChange=onChange
  }
  get current(){return this.tape.steps[this.index]}
  get playing(){return this.timer!==undefined}
  get last(){return this.tape.steps.length-1}
  private clear(){clearTimeout(this.timer);this.timer=undefined}
  private schedule(){
    this.timer=setTimeout(()=>{
      this.index++
      if(this.index<this.last) this.schedule()
      else this.clear()
      this.onChange(this)
    },920/this.rate)
  }
  speed(rate:number){
    if(![0.5,1,1.5,2,4].includes(rate))throw Error('Unsupported speed.')
    this.rate=rate
    if(this.playing){this.clear();this.schedule()}
    this.onChange(this)
  }
  play(){if(!this.playing&&this.index<this.last){this.schedule();this.onChange(this)}}
  pause(){this.clear();this.onChange(this)}
  seek(i:number){
    if(!Number.isInteger(i))throw Error('Use a whole step.')
    this.clear();this.index=Math.max(0,Math.min(this.last,i));this.onChange(this)
  }
  next(){this.seek(this.index+1)}
  previous(){this.seek(this.index-1)}
  reset(){this.seek(0)}
  dispose(){this.clear()}
}

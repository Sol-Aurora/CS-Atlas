const $=s=>document.querySelector(s)
const slider=$('#progress'), picker=$('#preset')
const brushes=['view','wall','weight','erase','start','goal']
const legends=['plain','wall','weight','expanded','frontier','current','route']
let id='seed',board,runs,time=0,limit,timer,brush='view',cursor=0,drag=null,notice=''
const panels=['Dijkstra','A*'].map((name,i)=>{
  const card=document.createElement('article')
  card.innerHTML=`<div class="meta"><h2>${name}</h2><code>${i?'g + h':'g'}</code><span></span></div>
    <div class="numbers"><span data-t="expanded"></span><b></b><span data-t="cost"></span><b></b></div>
    <svg tabindex="0" role="group" aria-describedby="hint" viewBox="0 0 540 360"></svg>`
  $('section').append(card)
  const svg=card.querySelector('svg')
  svg.innerHTML=Array.from({length:216},(_,j)=>
    `<g aria-hidden="true" transform="translate(${j%18*30} ${Math.floor(j/18)*30})"><rect x="1.4" y="1.4" width="27.2" height="27.2" rx="4"/><text x="15" y="20"></text></g>`).join('')
  const cells=Array.from(svg.children)
  const line=document.createElementNS('http://www.w3.org/2000/svg','polyline')
  svg.append(line)
  svg.onkeydown=keyEdit
  svg.onpointerdown=e=>{
    if(e.button||!e.isPrimary||brush==='view')return
    drag={svg,pointer:e.pointerId,rect:svg.getBoundingClientRect()}
    svg.setPointerCapture(e.pointerId)
    paint(e)
  }
  svg.onpointercancel=()=>{drag=null}
  svg.onpointermove=e=>{if(drag?.svg===svg&&drag.pointer===e.pointerId)paint(e)}
  svg.onlostpointercapture=()=>{drag=null}
  return {name,svg,cells,line,status:card.querySelector('.meta span'),numbers:card.querySelectorAll('b'),old:[]}
})
for(const key of [...presets,'custom']){
  const option=document.createElement('option')
  option.value=key
  option.dataset.t=key
  option.disabled=key==='custom'
  picker.append(option)
}
$('#legend').innerHTML=legends.map(k=>`<span><i class="${k}"></i><span data-t="${k}"></span></span>`).join('')
for(const key of [...brushes,'restore']){
  const b=document.createElement('button')
  b.dataset.t=key
  b.onclick=()=>{if(key==='restore')loadMap('seed');else{tool(key);draw(time)}}
  $('#tools').append(b)
}
function tool(key){
  brush=key
  drag=null
  document.body.classList.toggle('editing',key!=='view')
  for(const b of $('#tools').children){
    if(b.dataset.t!=='restore')b.setAttribute('aria-pressed',String(b.dataset.t===key))
  }
  $('#hint').textContent=t(key==='view'?'idle':'edit')
}
function notify(key=''){
  notice=key
  $('#notice').textContent=key?t(key):''
  $('#link').hidden=key!=='manual'&&key!=='copied'
}
function language(code,remember=false){
  locale=code
  document.documentElement.lang=code==='zh'?'zh-CN':'en'
  document.title='CS Atlas · '+t('title')
  if(remember)try{localStorage.setItem('atlas-language',code)}catch{}
  for(const el of document.querySelectorAll('[data-t]'))el.textContent=t(el.dataset.t)
  for(const el of document.querySelectorAll('[data-label]'))el.setAttribute('aria-label',t(el.dataset.label))
  $('#lang').textContent=code==='en'?'简体中文':'English'
  $('#lang').setAttribute('aria-label',t('switcher'))
  tool(brush)
  notify(notice)
  draw(time)
}
function explanation(){
  const [a,b]=runs
  if(a.cost!==b.cost)return t('mismatch')
  const x=a.frames.length-1,y=b.frames.length-1
  const count=x===y?t('equal',x):t('less',x<y?'Dijkstra':'A*',Math.abs(x-y),x,y)
  const reason=!a.path.length?t('none'):a.cost===0?t('same'):t('optimal',a.cost)
  let extra=''
  if(id==='weighted'){
    const direct=board.map.slice(board.start+1,board.goal+1)
    extra=t('longer',direct.length,direct.reduce((sum,v)=>sum+v,0),a.path.length-1,a.cost)
  }else if(id==='corridor')extra=t('narrow')
  else if(a.cost>0&&a.path.length)extra=t('bias')
  return [count,reason,extra,t('caveat')].filter(Boolean).join(' ')
}
function draw(value){
  time=Math.min(limit,Math.max(0,Number(value)))
  if(time===limit)stop()
  slider.value=time
  $('#counter').textContent=time+' / '+limit
  $('#step').disabled=time===limit
  $('#play').textContent=t(timer?'pause':time===limit?'replay':'play')
  $('#purpose').textContent=t(id+'Tip')
  $('#result').textContent=time===limit?explanation():''
  panels.forEach(({svg,cells,line,status,numbers,name,old},i)=>{
    const {frames,path,cost}=runs[i]
    const n=Math.min(time,frames.length-1),done=n===frames.length-1
    const states=board.map.map(v=>v===0?'wall':v===5?'weight':'plain')
    for(let f=1;f<=n;f++)states[frames[f].node]='expanded'
    for(const j of frames[n].open)states[j]='frontier'
    if(done)for(const j of path)states[j]='route'
    else if(n)states[frames[n].node]='current'
    const points=done?path.map((j,k)=>{
      // Leave endpoint letters clear. Adjacent cell centers are 30 units apart.
      const neighbor=k===0?path[1]:k===path.length-1?path[k-1]:j
      const towards=neighbor??j
      return [j%18*30+15+(towards%18-j%18)*13,
        Math.floor(j/18)*30+15+(Math.floor(towards/18)-Math.floor(j/18))*13].join(',')
    }).join(' '):''
    if(line.getAttribute('points')!==points)line.setAttribute('points',points)
    status.textContent=t(done?(path.length?'done':'blocked'):timer?'running':time?'paused':'ready')
    numbers[0].textContent=n
    numbers[1].textContent=done?(path.length?cost:'∞'):'—'
    const pin=j=>j===board.start?(j===board.goal?'S/G':'S'):j===board.goal?'G':''
    svg.setAttribute('aria-label',[name,t('grid'),t('position',Math.floor(cursor/18)+1,cursor%18+1),pin(cursor)||t(states[cursor]),t(brush)].join(' '))
    cells.forEach((cell,j)=>{
      const endpoint=pin(j)
      const cls=(board.map[j]===5?'heavy ':'')+(endpoint?'pin':states[j])+(cursor===j?' cursor':'')
      const label=endpoint||(board.map[j]===5?'5':({expanded:'·',current:'●',route:''})[states[j]]||'')
      if(old[j]===cls+label)return
      old[j]=cls+label
      cell.setAttribute('class',cls)
      cell.lastChild.setAttribute('y',board.map[j]===5&&states[j]==='route'?'12':'20')
      cell.lastChild.textContent=label
    })
  })
}
function stop(){
  clearInterval(timer)
  timer=null
}
function pause(){stop();draw(time)}
function play(){
  stop()
  timer=setInterval(()=>draw(time+1),80/parseFloat($('#speed').value))
  draw(time===limit?0:time)
}
function rebuild(){
  stop()
  notify()
  picker.value=id
  runs=compare(board)
  slider.max=limit=Math.max(...runs.map(r=>r.frames.length-1))
  draw(0)
}
function clearLink(){
  if(location.hash)try{history.replaceState(null,'',location.pathname+location.search)}catch{}
}
function loadMap(key,custom){
  if(!custom)clearLink()
  id=key
  board=custom||preset(key)
  cursor=board.start
  tool('view')
  rebuild()
}
function edit(j){
  if(brush==='view')return
  cursor=j
  if(brush==='start'||brush==='goal'){
    board[brush]=j
    board.map[j]=1
    tool('view')
  }else{
    const v={wall:0,weight:5,erase:1}[brush]
    if(j===board.start||j===board.goal||board.map[j]===v)return
    board.map[j]=v
  }
  clearLink()
  id='custom'
  rebuild()
}
function paint(e){
  const r=drag.rect
  const x=Math.floor((e.clientX-r.left)*18/r.width)
  const y=Math.floor((e.clientY-r.top)*12/r.height)
  if(x<0||x>=18||y<0||y>=12){drag.last=null;return}
  // Keep the initial grid geometry and fill gaps between coalesced pointer events.
  const from=drag.last||{x,y}
  drag.last={x,y}
  const dx=x-from.x,dy=y-from.y
  const steps=Math.max(1,Math.abs(dx),Math.abs(dy))
  for(let k=1;k<=steps;k++){
    edit(Math.round(from.y+dy*k/steps)*18+Math.round(from.x+dx*k/steps))
  }
}
function keyEdit(e){
  const delta={ArrowLeft:cursor%18?-1:0,ArrowRight:cursor%18<17?1:0,ArrowUp:-18,ArrowDown:18}
  if(e.key in delta){
    const next=cursor+delta[e.key]
    if(next>=0&&next<216)cursor=next
    draw(time)
  }else if(e.key==='Enter'||e.key===' ')edit(cursor)
  else return
  e.preventDefault()
}
document.onkeydown=e=>{if(e.key==='Escape'){tool('view');pause()}}
document.onvisibilitychange=()=>{if(document.hidden)pause()}
window.onblur=()=>{drag=null}
$('#play').onclick=()=>timer?pause():play()
$('#step').onclick=()=>{stop();draw(time+1)}
$('#reset').onclick=()=>{stop();draw(0)}
$('#speed').onchange=()=>{if(timer)play()}
slider.oninput=()=>{stop();draw(slider.value)}
picker.onchange=()=>loadMap(picker.value)
$('#lang').onclick=()=>language(locale==='en'?'zh':'en',true)
$('#share').onclick=async()=>{
  const prefix=location.protocol==='file:'?'https://sol-aurora.github.io/CS-Atlas/':location.origin+location.pathname
  const link=prefix+encode(board)
  $('#link').value=link
  try{
    await navigator.clipboard.writeText(link)
    notify('copied')
  }catch{
    notify('manual')
    $('#link').select()
  }
}
function readLink(){
  const hash=location.hash
  const custom=decode(hash)
  const match=custom&&presets.find(key=>encode(preset(key))===location.hash)
  loadMap(custom?(match||'custom'):'seed',custom)
  if(hash&&!custom)notify('invalid')
}
window.onhashchange=readLink
let preferred
try{preferred=localStorage.getItem('atlas-language')}catch{}
readLink()
language(['zh','en'].includes(preferred)?preferred:/^zh(?:$|-CN|-Hans|-SG)/i.test(navigator.language)?'zh':'en')

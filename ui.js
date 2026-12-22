const $=s=>document.querySelector(s)
const width=18, count=216
let map,start,goal,runs,time,limit,timer,brush=0,painting=false
const panels=['Dijkstra','A*'].map((name,i)=>{
  const card=document.createElement('article')
  card.innerHTML='<div><b>'+name+'</b><em>'+(i?'g + h':'g')+'</em><span></span></div>'+
    '<svg viewBox="0 0 540 360" aria-label="'+name+' 地图"></svg><div></div>'
  $('section').append(card)
  return card
})
const slider=$('#progress')
function draw(t){
  time=Number(t)
  slider.value=time
  $('output').value=time+' / '+limit
  if(time===limit) pause()
  panels.forEach((card,i)=>{
    const {frames,path,cost}=runs[i]
    const n=Math.min(time,frames.length-1),done=n===frames.length-1
    const seen=new Set(frames.slice(1,n+1).map(f=>f.node))
    card.querySelector('span').textContent=done?(path.length?'已到达':'无解'):time?'搜索中':'准备就绪'
    card.lastChild.innerHTML='已展开 <strong>'+n+'</strong> 路径成本 <strong>'+(done?(path.length?cost:'∞'):'—')+'</strong>'
    card.querySelector('svg').innerHTML=map.map((v,j)=>{
      const x=j%width*30,y=Math.floor(j/width)*30
      const pin=j===start?(j===goal?'S/G':'S'):j===goal?'G':''
      const cls=pin?'pin':done&&path.includes(j)?'route':seen.has(j)?'seen':
        frames[n].open.includes(j)?'open':!v?'wall':v===5?'weight':''
      const label=pin||(!done&&frames[n].node===j?'●':v===5?'5':'')
      return '<rect data-id="'+j+'" x="'+(x+1)+'" y="'+(y+1)+'" width="28" height="28" rx="5" class="'+cls+'"/>'+
        (label?'<text x="'+(x+15)+'" y="'+(y+20)+'">'+label+'</text>':'')
    }).join('')
  })
}
function pause(){
  clearInterval(timer)
  timer=null
  $('#play').textContent='▶　播放'
}
function rebuild(){
  pause()
  runs=[false,true].map(mode=>search(map,width,start,goal,mode))
  slider.max=limit=Math.max(...runs.map(r=>r.frames.length-1))
  draw(0)
}
function restore(){
  map=terrain(45,count)
  start=145
  goal=70
  map[start]=map[goal]=1
  rebuild()
}
function play(){
  if(time===limit) draw(0)
  $('#play').textContent='Ⅱ　暂停'
  timer=setInterval(()=>draw(time+1),80/parseFloat($('select').value))
}
$('#play').onclick=()=>timer?pause():play()
$('select').onchange=()=>{if(timer){pause();play()}}
$('#step').onclick=()=>{pause();draw(Math.min(limit,time+1))}
$('#reset').onclick=()=>{pause();draw(0)}
$('#restore').onclick=restore
slider.oninput=()=>{pause();draw(slider.value)}
;['■ 墙','5 权重','擦除','S 起点','G 终点'].forEach((name,i)=>{
  const button=document.createElement('button')
  button.textContent=name
  button.onclick=()=>{
    brush=i
    for(const el of $('#tools').children) el.setAttribute('aria-pressed',el===button)
  }
  $('#tools').append(button)
  if(!i)button.click()
})
function paint(e){
  const j=Number(document.elementFromPoint(e.clientX,e.clientY)?.dataset.id)
  if(!Number.isInteger(j))return
  if(brush>=3){
    if(brush===3)start=j
    else goal=j
    map[j]=1
    painting=false
  }else{
    if(j===start||j===goal||map[j]===[0,5,1][brush])return
    map[j]=[0,5,1][brush]
  }
  rebuild()
}
$('section').onpointerdown=e=>{if(e.button===0&&e.target.closest('svg')){painting=true;paint(e)}}
window.onpointermove=e=>{if(painting)paint(e)}
window.onpointerup=window.onpointercancel=window.onblur=()=>painting=false
restore()

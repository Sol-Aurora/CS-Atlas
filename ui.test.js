const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const {preset,presets,encode,decode,compare}=require('./lab')

const results=[[149,51,22],[205,21,20],[194,111,26],[185,25,17],[16,16,15]]
for(const [i,id] of presets.entries())test('preset and shared map: '+id,()=>{
  const board=preset(id)
  const copy=decode(encode(board))
  assert.deepEqual(copy,board)
  const [a,b]=compare(copy)
  assert.deepEqual([a.frames.length-1,b.frames.length-1,a.cost],results[i])
  assert.equal(a.cost,b.cost)
  assert.deepEqual(compare(board),[a,b])
})
test('reject malformed, oversized, blocked and out-of-range links',()=>{
  const s=encode(preset('seed'))
  for(const hash of [null,'','#v1.1.2.0',s+'1',s.replace('145','216'),s.replace('v1','v2'),
    s.slice(0,-1)+'9','#v1.0.1.'+'0'.repeat(216),'1'.repeat(100000)])assert.equal(decode(hash),null)
})
function setup(hash=''){
  function element(){
    return {
      children:[],dataset:{},attrs:{},nodes:{},lastChild:{setAttribute(){}},
      append(child){this.children.push(child)},
      querySelector(key){return this.nodes[key]??=element()},
      querySelectorAll(){return [element(),element()]},
      getAttribute(k){return this.attrs[k]},
      setAttribute(k,v){this.attrs[k]=v},
      set innerHTML(v){if(v.startsWith('<g '))this.children=Array.from({length:216},element)},
      select(){},setPointerCapture(){},
      getBoundingClientRect(){return {left:0,top:0,width:540,height:360}}
    }
  }
  const document={...element(),querySelectorAll:()=>[],body:{classList:{toggle(){}}},documentElement:{},createElement:element,createElementNS:element}
  const ctx=vm.createContext({document,window:{},history:{replaceState(){ctx.location.hash=''}},location:{hash},navigator:{language:'fr'},
    setInterval(fn){ctx.tick=fn;return 1},clearInterval(){ctx.tick=null}})
  const run=code=>vm.runInContext(code,ctx)
  for(const name of ['search.js','lab.js','i18n.js','ui.js'])run(fs.readFileSync(name,'utf8'))
  return run
}
test('play, rewind, pause, switch language without changing state',()=>{
  const run=setup()
  assert.equal(run('locale'),'en')
  assert.equal(run('play();tick();$("#play").onclick();time'),1)
  assert.equal(run('tick'),null)
  assert.equal(run('$("#step").onclick();time'),2)
  assert.equal(run('slider.value=1;slider.oninput();time'),1)
  assert.equal(run('play();const oldRuns=runs;language("zh");tick();runs===oldRuns&&time===2'),true)
  assert.equal(run('draw(limit);panels.every(p=>p.numbers[1].textContent===22)'),true)
  assert.match(run('explanation()'),/98/)
  assert.ok(run('language("en");time===149&&runs===oldRuns&&limit===149'))
  assert.ok(run('Object.values(messages).every(pair=>pair.length===2&&pair.every(Boolean))'))
})
test('touch pointer, shared grid, edit, reset, restore and endpoints',()=>{
  const run=setup()
  run('draw(149);const tap=()=>panels[0].svg.onpointerdown({pointerType:"touch",isPrimary:true,button:0,clientX:45,clientY:15});tap()')
  assert.equal(run('time'),149)
  assert.ok(run('tool("weight");tap();time===0&&board.map[1]===5&&panels.every(p=>p.old[1].includes("heavy"))'))
  assert.ok(run('tool("wall");edit(1);draw(5);$("#reset").onclick();board.map[1]===0&&time===0'))
  assert.ok(run('loadMap("seed");limit===149&&board.map[1]===1'))
  assert.ok(run('tool("goal");edit(board.start);draw(limit);limit===1&&runs.every(r=>r.cost===0)'))
})
test('invalid link and disconnected grid',()=>{
  const run=setup('#bad')
  assert.equal(run('notice'),'invalid')
  assert.match(run('loadMap("corridor");tool("wall");edit(112);draw(limit);explanation()'),/reachable/)
})
test('shared weighted map keeps its teaching context',()=>{
  const run=setup(encode(preset('weighted')))
  assert.match(run('draw(limit);explanation()'),/15 moves and costs 47/)
  assert.equal(run('tool("wall");edit(2);draw(limit);explanation().includes("47.")'),false)
})
test('fast touch drag fills skipped cells even if layout shifts',()=>{
 const run=setup()
 run('tool("weight");const svg=panels[0].svg;svg.onpointerdown({button:0,isPrimary:true,pointerId:7,clientX:45,clientY:15})')
 run('svg.getBoundingClientRect=()=>({top:40,left:0,width:540,height:360});svg.onpointermove({pointerId:7,clientX:135,clientY:15})')
 assert.ok(run('board.map.slice(1,5).every(v=>v===5)'))
})

const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
test('同步回放、编辑、重置与恢复',()=>{
  const element=()=>({
    children:[],lastChild:{},nodes:{},
    append(child){this.children.push(child)},
    querySelector(key){return this.nodes[key]??=element()},
    click(){this.onclick()},setAttribute(){}
  })
  const document={...element(),createElement:element,elementFromPoint:()=>({dataset:{id:'1'}})}
  const ctx=vm.createContext({document,window:{},setInterval(fn){ctx.tick=fn;return 1},clearInterval(){ctx.tick=null}})
  const run=code=>vm.runInContext(code,ctx)
  for(const name of ['search.js','ui.js'])run(fs.readFileSync(name,'utf8'))
  assert.equal(run('play();tick();$("#play").onclick();time'),1)
  assert.equal(ctx.tick,null)
  assert.equal(run('$("#step").onclick();time'),2)
  assert.equal(run('slider.value=limit;slider.oninput();panels.every(p=>p.lastChild.innerHTML.includes(">22<"))'),true)
  assert.equal(run('brush=1;paint({});map[1]===5 ? time : -1'),0)
  assert.ok(run('panels.every(p=>p.querySelector("svg").innerHTML.includes(">5</text>"))'))
  assert.equal(run('brush=0;paint({});$("#reset").onclick();map[1]'),0)
  assert.equal(run('restore();limit'),149)
})

const engine=typeof module==='undefined'?{search,terrain}:require('./search.js')
const presets = ['seed','open','detour','weighted','corridor']
function preset(id) {
  let start=145, goal=70
  const map=id==='seed'?engine.terrain(45,216):Array(216).fill(1)
  if(id==='detour') for(let i=8;i<198;i+=18) map[i]=0
  if(id==='weighted'||id==='corridor'){
    start=109
    goal=124
    if(id==='weighted') map.fill(5,113,121)
    else {
      map.fill(0)
      map.fill(1,start,goal+1)
    }
  }
  map[start]=map[goal]=1
  return {map,start,goal}
}
function encode({map,start,goal}){
  return '#v1.'+start+'.'+goal+'.'+map.join('')
}
function decode(hash){
  if(typeof hash!=='string'||hash.length>228)return null
  const m=/^#v1\.(0|[1-9]\d{0,2})\.(0|[1-9]\d{0,2})\.([015]{216})$/.exec(hash)
  if(!m)return null
  const start=Number(m[1]),goal=Number(m[2]),map=Array.from(m[3],Number)
  return map[start]===1&&map[goal]===1?{map,start,goal}:null
}
function compare({map,start,goal}){
  return [false,true].map(mode=>engine.search(map,18,start,goal,mode))
}
if(typeof module!=='undefined') module.exports={preset,presets,encode,decode,compare}

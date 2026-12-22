function terrain(seed, n) {
  return Array.from({length:n}, () => {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0
    const r = seed / 2**32
    return r < .18 ? 0 : r < .27 ? 5 : 1
  })
}

function search(map, width, start, goal, astar=false) {
  const distance = map.map(()=>Infinity), parent = [], closed = new Set()
  const minimum = Math.min(...map.filter(Boolean))
  const score = i => distance[i] + (astar ? minimum * (
    Math.abs(i%width-goal%width)+Math.abs(Math.floor(i/width)-Math.floor(goal/width))
  ) : 0)
  const frames = [{open:[start]}]
  distance[start] = 0
  while (true) {
    const open = []
    let u, best = Infinity
    // Row-major scan keeps the lowest index on equal priority.
    for(let i=0;i<map.length;i++){
      if(closed.has(i) || distance[i]===Infinity) continue
      open.push(i)
      if(score(i)<best){ u=i; best=score(i) }
    }
    frames.at(-1).open = open
    if(u===undefined) return {frames,path:[],cost:Infinity}
    closed.add(u)
    frames.push({node:u,open:[]})
    if(u===goal){
      const path = []
      for(let i=u;i!==undefined;i=parent[i]) path.push(i)
      return {frames,path:path.reverse(),cost:distance[u]}
    }
    const x=u%width
    for(const v of [u-width,x?u-1:-1,x<width-1?u+1:-1,u+width]){
      if(map[v] && !closed.has(v) && distance[u]+map[v]<distance[v]){
        parent[v]=u
        distance[v]=distance[u]+map[v]
      }
    }
  }
}
if(typeof module!=='undefined') module.exports={terrain,search}

const test = require('node:test')
const assert = require('node:assert/strict')
const {search,terrain} = require('./search')

// Bellman-Ford over all ordered pairs, independent of grid neighbor generation.
function verify(a,w,s,t,expected){
  const near=(i,j)=>Math.abs(i%w-j%w)+Math.abs(~~(i/w)-~~(j/w))===1
  const d=a.map(()=>Infinity)
  d[s]=0
  for(let k=1;k<a.length;k++) a.forEach((_,i)=>a.forEach((v,j)=>{
    if(v && near(i,j)) d[j]=Math.min(d[j],d[i]+v)
  }))
  if(expected!==undefined) assert.equal(d[t],expected)
  for(const mode of [false,true]){
    const r=search(a,w,s,t,mode)
    assert.deepEqual(r,search(a,w,s,t,mode))
    assert.equal(r.cost,d[t])
    assert.equal(new Set(r.frames.slice(1).map(f=>f.node)).size,r.frames.length-1)
    if(r.cost===Infinity){assert.deepEqual(r.path,[]);continue}
    assert.equal(r.path[0],s)
    assert.equal(r.path.at(-1),t)
    assert.equal(r.path.slice(1).reduce((sum,v,i)=>{
      assert.ok(a[v] && near(r.path[i],v))
      return sum+a[v]
    },0),r.cost)
  }
}
test('绕行',()=>verify([1,5,1,1,1,1],3,0,2,4))
test('无解',()=>verify([1,0,1],3,0,2,Infinity))
test('重合',()=>verify([5],1,0,0,0))
test('等价路径',()=>verify([2,2,2,2],2,0,3,4))
test('300 张合成小图',()=>{
  for(let i=0;i<300;i++){
    const a=terrain(i*7891,20)
    a[16]=a[3]=1
    verify(a,5,16,3)
  }
})
test('non-unit minimum and varied terrain',()=>{
  verify([2,9,3,2,2,2],3,0,2,9)
  for(let i=1;i<=100;i++){
    const a=terrain(i*12345,24).map((v,j)=>v?2+(i*j)%8:0)
    a[0]=a[23]=2
    verify(a,6,0,23)
  }
})

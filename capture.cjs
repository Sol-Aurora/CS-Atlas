const fs=require('node:fs'), {spawn}=require('node:child_process')
const profile=require('node:path').resolve('.chrome')
const portFile=profile+'/DevToolsActivePort'
fs.mkdirSync(profile,{recursive:true})
fs.rmSync(portFile,{force:true})
const proc=spawn(process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',
 ['--headless=new','--disable-gpu','--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'})
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
async function main(){
 for(let i=0;i<100&&!fs.existsSync(portFile);i++)await sleep(100)
 const port=parseInt(fs.readFileSync(portFile,'utf8'))
 const tabs=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()
 const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl)
 await new Promise(r=>ws.onopen=r)
 let id=0
 function send(method,params={}){
  return new Promise((resolve,reject)=>{
   ws.onmessage=e=>{
    const msg=JSON.parse(e.data)
    if(msg.id===id) msg.error?reject(msg.error):resolve(msg.result)
   }
   ws.send(JSON.stringify({id:++id,method,params}))
  })
 }
 async function js(expression){
  const r=await send('Runtime.evaluate',{expression,returnByValue:true})
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception.description)
  return r.result.value
 }
 const size=(width,height)=>send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false})
 await size(1200,930)
 await send('Page.navigate',{url:require('node:url').pathToFileURL(require('node:path').resolve('index.html')).href})
 await sleep(700)
 const assert=require('node:assert/strict')
 assert.equal(await js('document.querySelectorAll("rect").length'),432)
 await js('document.querySelector("#play").click()')
 await sleep(350)
 const t=await js('pause();time')
 assert.ok(t>0)
 await sleep(150)
 assert.equal(await js('time'),t)
 assert.equal(await js('$("#step").click();time'),t+1)
 assert.equal(await js('$("#reset").click();time'),0)
 const [x,y]=await js('var box=$("article g:nth-of-type(2) rect").getBoundingClientRect();[box.x+10,box.y+10]')
 for(const i of [2,1,3]){
  await js('$("#tools").children['+i+'].click()')
  for(const type of ['mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1})
  assert.equal(await js('board.map[1]'),[null,0,5,1][i])
  assert.equal(await js('panels[0].cells[1].outerHTML===panels[1].cells[1].outerHTML'),true)
 }
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
 assert.equal(await js('getComputedStyle($("#play")).transitionDuration'),'0s')
 await size(375,812)
 assert.ok(await js('document.documentElement.scrollWidth<=375'))
 await size(1200,930)
 await js('loadMap("seed");language("en")')
 fs.mkdirSync('.frames',{recursive:true})
 const max=await js('limit')
 for(let n=0;n<=Math.ceil(max/5);n++){
  await js('slider.value='+n*5+';slider.oninput()')
  const {data}=await send('Page.captureScreenshot',{format:'png'})
  fs.writeFileSync('.frames/'+String(n).padStart(3,'0')+'.png',Buffer.from(data,'base64'))
 }
 console.log(await js('panels.map(p=>p.status.textContent)'))
 ws.close()
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>proc.kill())

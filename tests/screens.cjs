'use strict'
// Measure title, queue, decisions, reviews, chapters, journals and finales.
// Normal vertical scrolling is intentional. Use SHOTS=/tmp/previews to inspect.
const {chromium,webkit}=require('playwright'),fs=require('node:fs')
const assert=require('node:assert/strict'),path=require('node:path')
const local=require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href
const sizes=[[320,568],[360,640],[375,667],[390,844],[412,915],[430,932],[530,320],[568,320],[667,375],[844,390],[768,1024],[1024,768],[1440,900]]
const web=process.env.BROWSER==='webkit',engine=web?webkit:chromium
const browserPath=web?engine.executablePath():process.env.CHROMIUM||(fs.existsSync(engine.executablePath())?undefined:'/tmp/chromium')
const dir=process.env.SHOTS,issues=[],errors=[]
if(dir)fs.mkdirSync(dir,{recursive:true})
let total=0
async function run(){
 const b=await engine.launch({headless:true,executablePath:browserPath})
 try{
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(local)
 await p.evaluate(()=>document.fonts.ready)
 const probe=async(label)=>{
  await p.evaluate(()=>document.fonts.ready)
  const result=await p.evaluate(()=>{
   const errors=[],scope=modal.open?modal:app,W=innerWidth
   const visible=[...scope.querySelectorAll('button,summary')].filter(x=>x.offsetHeight>0)
   if(document.documentElement.scrollWidth>W+1||scope.scrollWidth>scope.clientWidth+1)errors.push('page width')
   if(!visible.length)errors.push('no controls')
   const bounds=visible.map(el=>el.getBoundingClientRect())
   for(const [i,el] of visible.entries()){
    const r=bounds[i],name=el.dataset.a||el.textContent
    const clip=el.closest('.summary,.coverCard,.landing')
    if(clip&&getComputedStyle(clip).display!=='contents'&&(r.left<clip.getBoundingClientRect().left||r.right>clip.getBoundingClientRect().right))errors.push(name+' outside card')
    if(r.left<-.5||r.right>W+.5||el.scrollWidth>el.clientWidth+2||el.scrollHeight>el.clientHeight+2)errors.push(name+' clipped')
    if((r.height<43.8||r.width<43.8)&&!el.disabled)errors.push(name+' size '+[r.width,r.height])
    if(!modal.open&&bounds.some((box,j)=>i<j&&Math.min(box.right,r.right)-Math.max(box.left,r.left)>1&&Math.min(box.bottom,r.bottom)-Math.max(box.top,r.top)>1))errors.push(name+' overlap')
   }
   if(atHome()&&!modal.open&&document.querySelector('[data-a=begin]').getBoundingClientRect().bottom>innerHeight+1)errors.push('start below fold')
   if(atHome()&&!modal.open){
    const logo=document.querySelector('.wordmark').getBoundingClientRect()
    const tools=document.querySelector('.homeTools').getBoundingClientRect()
    if(logo.top<tools.bottom-1)errors.push('logo vs tools '+[tools.bottom,logo.top])
   }
   return errors
  })
  const [w,h]=Object.values(p.viewportSize()),lang=await p.locator('html').getAttribute('lang')
  total++
  if(result.length)issues.push([w,h,lang,label,...result])
  if(dir&&['title','desk','day1','day7','final','endings','journal','loss'].includes(label))await p.screenshot({path:path.join(dir,`${w}-${lang}-${label}.jpg`),quality:82,fullPage:true})
 }
 for(const [width,height] of sizes){
  await p.setViewportSize({width,height})
  for(const lang of ['en','zh']){
   await p.evaluate(lang=>{
    if(modal.open)close(true)
    zh=lang==='zh';browseTitle=false;s=H.start();render(true)
   },lang)
   await probe('title')
   await p.evaluate(()=>run('endings'))
   await p.evaluate(()=>document.querySelector('details').open=true)
   await probe('endings')
   await p.evaluate(()=>{close();s.started=true;render(true)})
   await probe('desk')
   await p.evaluate(()=>panel('queue'));await probe('queue')
   await p.evaluate(()=>close())
   for(let i=0;i<8;i++){
    for(let j=0;j<4;j++){
     const file=i*4+j
     if(file!==0)await probe('file'+(file+1))
     await p.evaluate(()=>{
      if(!H.act(s,'answer',H.order(s).indexOf(0)))throw Error('answer')
      render(true)
     })
     await probe('review'+(file+1))
     await p.evaluate(()=>{
      if(!H.act(s,'next'))throw Error('advance')
      render(true)
     })
    }
    await probe(i===7?'final':'day'+(i+1))
    if(i===6){await p.evaluate(()=>panel('journal'));await probe('journal');await p.evaluate(()=>close())}
    if(i<7)await p.evaluate(i=>{
     if(!H.act(s,'next',i%3))throw Error('shift')
     render(true)
    },i)
   }
   await p.evaluate(()=>{
    s=H.start()
    while(s.phase!=='lost'){
     if(s.phase==='play')H.act(s,'answer',H.order(s).indexOf(1))
     else H.act(s,'next',2)
    }
    render(true)
   })
   await probe('loss')
  }
 }
 console.log(engine.name(),b.version(),sizes.length,'sizes × 2 languages,',total,'screens',issues.length,'failures')
 console.log(JSON.stringify(issues.slice(0,12)),errors)
 assert.equal(errors.length+issues.length,0)
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})

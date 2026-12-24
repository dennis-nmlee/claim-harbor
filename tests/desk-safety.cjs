'use strict'
// Pointer safety, score disclosure, cap feedback and saving after interrupted writes.
const {chromium,webkit}=require('playwright')
const path=require('node:path'),{existsSync}=require('node:fs')
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url')
const type=process.env.BROWSER==='webkit'?webkit:chromium
const executablePath=type===webkit?webkit.executablePath():process.env.CHROMIUM||
  (existsSync(chromium.executablePath())?undefined:'/tmp/chromium')
const url=pathToFileURL(path.resolve(__dirname,'../index.html')).href
const faults=[]
const settled=p=>p.evaluate(()=>navigator.locks?.request('claim-harbor-save',()=>{}))
async function open(b,width=390,height=844,locale='en-US'){
 const p=await b.newPage({viewport:{width,height},locale,isMobile:width<800,hasTouch:width<800,reducedMotion:'reduce'})
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>faults.push(e.message))
 await p.goto(url)
 await p.evaluate(()=>document.fonts.ready)
 return p
}
// Find a real point within the overlap of an answer and Next after repaint.
// Never count a test that missed the second button as a successful block.
async function sameSpot(b,w,h,mode,attempt=0){
 const p=await open(b,w,h)
 const point=await p.evaluate(mode=>{
   quick=mode==='quick'
   if(mode==='daily'){run('daily');run('switch')}else run('begin')
   const initial=structuredClone(s)
   for(let i=0;i<3;i++){
     s=structuredClone(initial);render(true)
     const button=document.querySelectorAll('.answer')[i]
     button.scrollIntoView({block:'nearest'})
     const box=button.getBoundingClientRect(),yOffset=scrollY
     H.act(s,'answer',i);render(true)
     const next=document.querySelector('[data-a="next"]').getBoundingClientRect()
     const l=Math.max(box.left,next.left),r=Math.min(box.right,next.right)
     const t=Math.max(box.top,next.top,0),z=Math.min(box.bottom,next.bottom,innerHeight)
     if(r-l<10||z-t<8)continue
     s=initial;render(true);window.scrollTo(0,yOffset)
     const x=Math.round((l+r)/2),y=Math.round((t+z)/2)
     if(!document.elementFromPoint(x,y)?.closest('.answer'))continue
     window.clickTrace=[]
     document.addEventListener('click',e=>window.clickTrace.push({time:e.timeStamp,a:e.target.closest('button')?.dataset.a}),true)
     return {x,y}
   }
 },mode)
 assert.ok(point,'No overlapping position '+[w,h,mode])
 const click=()=>w<800?p.touchscreen.tap(point.x,point.y):p.mouse.click(point.x,point.y)
 await click();await settled(p)
 await click();await settled(p)
 const view=await p.evaluate(()=>({events:window.clickTrace,phase:s.phase,n:s.history.length}))
 console.log(type.name(),w,mode,view)
 assert.ok(view.events[0].a.startsWith('answer:'))
 assert.equal(view.events[1].a,'next')
 if(view.events[1].time-view.events[0].time>=320&&attempt<2){
   console.log('Driver missed timing window. Repeating with a fresh page.')
   await p.close()
   return sameSpot(b,w,h,mode,attempt+1)
 }
 assert.ok(view.events[1].time-view.events[0].time<320,'Driver missed timing window')
 assert.deepEqual([view.phase,view.n],['result',1],'Repeated tap skipped the resident response')
 await p.waitForTimeout(340)
 await click();await settled(p)
 assert.deepEqual(await p.evaluate(()=>[s.phase,s.pos]),['play',1])
 await p.close()
}

async function feedback(b,locale){
 const p=await open(b,390,844,locale),zh=locale==='zh-CN'
 const act=async action=>{
   await p.locator('dialog[open] [data-a="'+action+'"],body:not(:has(dialog[open])) #app [data-a="'+action+'"]').first().tap()
   await settled(p)
 }
 const price=()=>p.locator('.hintText small').textContent()
 await act('begin')
 assert.equal(await price(),zh?'免费':'Free')
 // Malformed content should recover the backup, then allow a durable action.
 await p.keyboard.press('b');await settled(p)
 await p.keyboard.press('Enter');await settled(p)
 await act('hint')
 const earlier=await p.evaluate(()=>{
   const data=JSON.parse(localStorage.getItem('harbor-story'))
   data.coins+=300;data.earned+=300
   localStorage.setItem('harbor-story',JSON.stringify(data))
   return JSON.parse(localStorage.getItem('harbor-story-backup'))
 })
 assert.equal(earlier.pos,1)
 await p.reload()
 assert.deepEqual(await p.evaluate(()=>s),earlier)
 await p.locator('#app aside[role=status]').waitFor()
 await act('hint')
 assert.equal(await p.locator('#app aside').count(),0)
 await p.reload()
 assert.equal(await p.evaluate(()=>s.hinted&&H.valid(s)),true)
 assert.equal(await p.locator('#app aside').count(),0)
 // Use only legal actions for the file snapshots. Test the fourth-file shop
 // after three mistakes and the last shift when trust has reached its cap.
 const make=async (n,off)=>p.evaluate(([n,off])=>{
    s=H.start();s.started=true
    while(s.pos<n){
      H.act(s,'answer',H.order(s).indexOf(off?1:0));H.act(s,'next')
      if(s.phase==='break')H.act(s,'next',0)
      if(['lost','won'].includes(s.phase))throw Error('unreachable test state')
    }
    if(!H.valid(s)||!save())throw Error('invalid checkpoint')
    render(true)
 },[n,off])
 await make(3,true)
 await act('upgrades')
 const first=p.locator('.mbody .row').first()
 assert.ok(await first.locator('button').isDisabled())
 assert.ok((await first.locator('small.needs').innerText()).includes('14'))
 await act('close')
 await make(4,false)
 assert.equal(await price(),zh?'−30 分':'−30 pts')
 await act('hint')
 await p.evaluate(()=>run('answer:'+H.order(s).indexOf(0)))
 assert.equal(await p.evaluate(()=>s.history.at(-1).points),110)
 await make(28,false)
 await act('inspect');await act('mark:0');await act('mark:1');await act('verify')
 assert.match(await p.locator('#receiptResult b').innerText(),zh?/信任已满/:/already full/)
 assert.equal(await p.evaluate(()=>s.trust),100)
 await act('close')
 await make(31,false)
 await act('upgrades')
 assert.ok(await p.locator('[data-a="buy:8"]').isDisabled())
 await act('close')
 await p.evaluate(()=>{run('answer:'+H.order(s).indexOf(0));run('next')})
 await act('upgrades')
 assert.match(await p.locator('.balance').innerText(),zh?/已结束/:/Run complete/)
 await p.close()
}
;(async()=>{
 const b=await type.launch({executablePath,headless:true})
 try{
  for(const size of [[390,844,'story'],[320,568,'quick'],[1440,900,'story']])await sameSpot(b,...size)
  for(const lang of ['en-US','zh-CN'])await feedback(b,lang)
  assert.deepEqual(faults,[])
  console.log('Passed repeated answers, hint cost, full trust, shop status, backup recovery and resave')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

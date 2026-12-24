'use strict'
// Regression tests for duplicate taps, keyboard focus, accessible labels and status.
// Run with node tests/interaction.cjs. Optional BROWSER=webkit or CHROMIUM=/path.
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {existsSync}=require('node:fs')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const local=pathToFileURL(resolve(__dirname,'../index.html')).href
const target=process.env.BROWSER==='webkit'?webkit:chromium
const executablePath=target===webkit?webkit.executablePath():process.env.CHROMIUM||
  (existsSync(chromium.executablePath())?undefined:existsSync('/tmp/chromium')?'/tmp/chromium':undefined)
const errors=[]
async function open(browser,width,height,locale,reducedMotion='reduce'){
 const touch=width<880
 const p=await browser.newPage({viewport:{width,height},locale,reducedMotion,hasTouch:touch,isMobile:touch})
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(local)
 await p.evaluate(()=>document.fonts.ready)
 const begin=p.locator('[data-a=begin]')
 await begin.waitFor()
 const box=await begin.boundingBox()
 assert.ok(box.width>=44&&box.height>=44,'Start button must have a 44px target')
 const small=await p.evaluate(()=>[...document.querySelectorAll('.landing button')].filter(el=>
   el.offsetWidth&&(el.offsetWidth<44||el.offsetHeight<44)).map(el=>el.dataset.a))
 assert.deepEqual(small,[],'Small title controls at '+width)
 if(touch)await begin.tap()
 else await begin.click()
 await settled(p)
 await p.waitForSelector('.answer')
 return p
}
const settled=p=>p.evaluate(()=>navigator.locks?.request('claim-harbor-save',()=>{}))
async function press(p,key){await p.keyboard.press(key);await settled(p)}
const brief=p=>p.evaluate(()=>[s.phase,s.history.length,s.trust])
const active=p=>p.evaluate(()=>document.activeElement.dataset.a)
const onScreen=p=>p.evaluate(()=>{
 const b=document.activeElement.getBoundingClientRect()
 return b.top>=0&&b.bottom<=innerHeight+1&&b.width>0
})

async function rapid(p,tap){
 // Start the interval on input, not after the first paint and driver reply.
 // Keep the actual event gap so a slow host cannot silently test two normal taps.
 const trace=await p.evaluateHandle(()=>{
  const events=[]
  document.addEventListener('click',e=>{
   events.push({time:e.timeStamp,x:e.clientX,y:e.clientY,target:e.target.closest('[data-a]')?.dataset.a})
  },true)
  return events
 })
 await Promise.all([tap(),p.waitForTimeout(135).then(tap)])
 await settled(p)
 const events=await trace.jsonValue()
 await trace.dispose()
 assert.ok(events.length,'No input received')
 if(events.length>1){
  const gap=events[1].time-events[0].time
  assert.ok(gap<320,'Input gap exceeded double-tap guard: '+JSON.stringify(events))
 }
 return events
}

async function opening(browser){
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'en-US',reducedMotion:'reduce'})
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(local)
 await p.evaluate(()=>document.fonts.ready)
 const start=p.locator('[data-a=begin]')
 await start.waitFor()
 for(const key of ['a','b','c'])await press(p,key)
 assert.deepEqual(await brief(p),['play',0,70],'Keyboard cannot decide hidden claims')
 assert.ok(await start.isVisible())
 await p.locator('[data-a=endings]').focus()
 await press(p,'Enter')
 const clue=p.locator('dialog[open] summary').first()
 await clue.focus()
 await press(p,'Enter')
 assert.ok(await clue.evaluate(el=>el.parentElement.open))
 await press(p,'Escape')
 assert.equal(await active(p),'endings')
 await start.scrollIntoViewIfNeeded()
 const rect=await start.boundingBox()
 const tap=()=>p.touchscreen.tap(Math.round(rect.x+rect.width/2),Math.round(rect.y+rect.height/2))
 const events=await rapid(p,tap)
 assert.deepEqual(await brief(p),['play',0,70],'The second tap must not decide a claim '+JSON.stringify(events))
 assert.equal(await p.locator('main .answer:visible').count(),3)
 assert.equal(await p.locator('dialog[open]').count(),0)
 await p.reload()
 assert.equal(await p.locator('main .answer:visible').count(),3,'Opening only appears on fresh runs')
 await p.locator('header [data-a=settings]').focus()
 await press(p,'Enter')
 await p.locator('dialog [data-a=home]').focus()
 await press(p,'Enter')
 assert.ok(await start.isVisible())
 await start.focus()
 await press(p,'Enter')
 assert.equal(await p.locator('main .answer:visible').count(),3)
 assert.ok(await p.evaluate(()=>document.activeElement.matches('h1')))
 await p.close()
}

async function repeated(browser,width,height,locale,motion){
 const p=await open(browser,width,height,locale,motion)
 const small=await p.evaluate(()=>[...document.querySelectorAll('#app button')].filter(el=>
   el.offsetWidth&&(el.offsetWidth<44||el.offsetHeight<44)).map(el=>el.dataset.a))
 assert.deepEqual(small,[],'Small opening controls at '+width)
 await press(p,'b')
 const next=p.locator('[data-a=next]')
 await next.scrollIntoViewIfNeeded()
 const box=await next.boundingBox()
 const x=Math.round(box.x+box.width/2),y=Math.round(box.y+box.height/2)
 const tap=()=>width<880?p.touchscreen.tap(x,y):p.mouse.click(x,y)
 const events=await rapid(p,tap)
 assert.deepEqual(await brief(p),['play',1,73],[width,locale,motion,JSON.stringify(events)].join(' '))
 await p.waitForTimeout(350)
 // On some devices the same spot lies outside the answer area. In that case
 // press an answer directly. In either case a deliberate choice must work.
 const overlap=await p.evaluate(([x,y])=>!!document.elementFromPoint(x,y)?.closest('.answer'),[x,y])
 if(overlap)await tap()
 else await p.locator('.answer').first().click()
 await settled(p)
 assert.deepEqual((await brief(p)).slice(0,2),['result',2])
 await p.close()
 return Number(overlap)
}
async function expandTools(p){
 await p.locator('header [data-a=settings]').focus()
 await press(p,'Enter')
 await p.locator('dialog [data-a=advanced]').focus()
 await press(p,'Enter')
 await press(p,'Escape')
 assert.ok(await p.locator('[data-a=scan]').isVisible())
}
async function aids(browser,width,height){
 const p=await open(browser,width,height,'en-US')
 await expandTools(p)
 for(const aid of ['hint','scan']){
  await p.locator('[data-a='+aid+']').focus()
  await press(p,'Enter')
  assert.ok(await p.evaluate(()=>document.activeElement.matches('.tip')))
  assert.ok(await onScreen(p))
  await press(p,'Enter')
  assert.deepEqual(await brief(p),['play',0,70])
  await press(p,'Tab')
  assert.match(await active(p),/^answer:/)
  assert.ok(await onScreen(p))
 }
 await press(p,'Enter')
 assert.equal((await brief(p))[1],1)
 await p.close()
}
async function panels(browser,locale){
 const zh=locale==='zh-CN'
 const p=await open(browser,390,844,locale)
 await expandTools(p)
 const enter=async selector=>{
  await p.locator(selector).focus()
  await press(p,'Enter')
 }
 await enter('header [data-a=settings]')
 await enter('dialog [data-a=still]')
 assert.equal(await active(p),'still')
 await press(p,'Escape')
 assert.equal(await active(p),'settings')
 await press(p,'a')
 const notice=p.locator('#notice')
 assert.match(await notice.textContent(),zh?/复核已纠正/:/Corrected/)
 await enter('header [data-a=language]')
 assert.match(await notice.textContent(),zh?/Corrected/:/复核已纠正/)
 await enter('header [data-a=language]')
 await enter('[data-a=next]')
 assert.equal(await notice.textContent(),'')
 for(let j=1;j<4;j++){
  await press(p,await p.evaluate(()=>'abc'[H.order(s).indexOf(0)]))
  assert.match(await notice.textContent(),zh?/判断正确/:/^Correct ·/)
  await press(p,'Enter')
 }
 await enter('main [data-a=upgrades]')
 const names=await p.locator('dialog .buy').evaluateAll(nodes=>nodes.map(el=>el.getAttribute('aria-label')))
 assert.equal(new Set(names).size,12)
 for(const name of names)assert.match(name,zh?/购买.+\d+ 金币/:/Buy .+\d+ coins/)
 assert.match(names[4],zh?/需先购买/:/Requires/)
 await enter('dialog [data-a="buy:1"]')
 assert.ok(await p.evaluate(()=>document.activeElement.classList.contains('earned')))
 await enter('.mtop [data-a=close]')
 assert.ok(await p.evaluate(()=>document.activeElement.matches('main [data-a=upgrades]')))
 await enter('nav [data-a=book]')
 const files=await p.locator('dialog').ariaSnapshot()
 assert.match(files,zh?/复核已纠正/:/Corrected/)
 assert.match(files,zh?/判断正确/:/Correct ·/)
 await press(p,'Escape')
 await enter('main [data-a=extra]')
 await enter('dialog [data-a="pin:2"]')
 await enter('dialog [data-a="pin:3"]')
 await enter('dialog [data-a=submit]')
 const puzzle=await p.locator('dialog').ariaSnapshot()
 assert.equal((puzzle.match(zh?/未选 · 必需/g:/Unselected · Required/g)||[]).length,2)
 assert.equal((puzzle.match(zh?/已选 · 无需/g:/Selected · Not needed/g)||[]).length,2)
 await p.close()
}
;(async()=>{
 const b=await target.launch({executablePath,headless:true})
 try{
  console.log(target.name(),b.version())
  await opening(b)
  for(const [w,h] of [[320,568],[844,390]])await aids(b,w,h)
  for(const locale of ['en-US','zh-CN'])await panels(b,locale)
  console.log('Keyboard, labels, evidence and status passed')
  let overlaps=0,total=0
  for(const [w,h] of [[390,844],[375,812],[320,568],[430,932],[844,390],[1440,900]])
   for(const locale of ['en-US','zh-CN'])for(const motion of ['reduce','no-preference']){
    overlaps+=await repeated(b,w,h,locale,motion)
    total++
   }
  assert.deepEqual(errors,[])
  console.log({tested:total,overlaps,accidentalAnswers:0})
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})

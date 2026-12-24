'use strict'
// Run with node tests/controls.cjs. Set BROWSER=webkit for a second engine.
// Playwright drives every interaction. Engine checkpoints are used only
// to reach non-leading cases repeatedly without completing a new campaign.
const {chromium,webkit}=require('playwright'), {writeFileSync,existsSync}=require('fs')
const assert=require('node:assert/strict'),path=require('path'),{pathToFileURL}=require('url')
const H=require('../engine.js'),extras=require('../extras.js')
const film=require('../cinema.js'),exhibits=require('../receipts.js')
const source=pathToFileURL(path.resolve(__dirname,'../index.html')).href
const exe=process.env.CHROMIUM||(existsSync('/tmp/chromium')?'/tmp/chromium':undefined)
const apple=process.env.BROWSER==="webkit"
const save=(n,o)=>process.env.RESULTS_DIR&&writeFileSync(path.resolve(process.env.RESULTS_DIR,(apple?"webkit-":"")+n+'.json'),JSON.stringify(o,null,1))
const actions=[],errs=[],cases=[],pairs=[],snap=structuredClone
const before=[],breaks=[]
let disclosures=0
let game=H.start()
game.started=true
for(let j=0;j<32;j++){
 before.push(snap(game))
 H.act(game,'answer',H.order(game).indexOf(0))
 H.act(game,'next')
 if(game.phase==='break'){breaks.push(snap(game));H.act(game,'next',1)}
}
const due=[80,120,0,0,240,90,0,0,0,95,65,120,0,120,70,160,150,100,220,90,0,135,288,0,140,75,90,168,175,0,110,320]
async function audit(b,L){
 const touch=L===1,lang=L?'zh-CN':'en-US'
 const c=await b.newContext({locale:lang,viewport:touch?{width:390,height:844}:{width:1440,height:900},isMobile:touch,hasTouch:touch,reducedMotion:'reduce'})
 const p=await c.newPage()
 p.setDefaultTimeout(10000)
 p.on('pageerror',e=>errs.push(e.message))
 
 await p.goto(source)
 await p.evaluate(()=>document.fonts.ready)
 const set=async state=>{
  assert.ok(H.valid(state))
  // Loading an independent branch is equivalent to a fresh page load. Never
  // carry a tap from the other timeline into this one. Normal transitions
  // retain their guard, exercised with real repeated taps in desk-safety.
  await p.evaluate(input=>{
    if(modal.open)close()
    transition=null
    s=input;mode=s.daily?'daily':'story';save();render();window.scrollTo(0,0)
  },state)
 }
 const state=()=>p.evaluate(()=>s)
 const is=async name=>assert.equal(await p.evaluate(()=>modal.open?screen:s.phase),name)
 const click=async (a,scope='',nth=0)=>{
  const obj=p.locator((scope?scope+' ':'')+'button[data-a="'+a+'"]:visible').nth(nth)
  // Fast path for stable buttons. Send actual device events only after a
  // center hit test, falling back to Playwright's automatic waits otherwise.
  const meta=await obj.evaluate(e=>{
   e.scrollIntoView({block:'nearest',behavior:'instant'})
   const rect=e.getBoundingClientRect()
   const x=Math.round(rect.left+rect.width/2),y=Math.round(rect.top+rect.height/2)
   const stable=matchMedia('(prefers-reduced-motion: reduce)').matches
   const hit=stable&&!e.disabled&&e.contains(document.elementFromPoint(x,y))
   const context=e.closest('dialog')?screen:e.closest('nav')?'nav':e.closest('header')?'header':
     document.body.classList.contains('atHome')?'home':s.phase
   return {label:e.getAttribute('aria-label')||e.innerText,context,position:s.pos+1,x,y,hit}
  })
  if(meta.hit){
   if(touch)await p.touchscreen.tap(meta.x,meta.y)
   else await p.mouse.click(meta.x,meta.y)
  }else if(touch)await obj.tap()
  else await obj.click()
  await p.evaluate(()=>navigator.locks?.request('claim-harbor-save',()=>{}))
  actions.push({lang,id:a,context:meta.context,label:meta.label,position:meta.position})
 }
 // Run from UI checkpoints. Opening a replay changes no member decisions.
 const replay=async (j,reviewed)=>{
  const phase=await state()
  await click('reel:'+j,reviewed?'.mbody':'main')
  await is('reel')
  const captions=await p.locator('.reel figcaption').allTextContents()
  const expected=film[j].lines.slice(0,3).map(line=>line[L])
  if(reviewed)expected.push((phase.history[j].correct?film[j].lines[3]:film[j].correction)[L])
  assert.deepEqual(captions,expected,'Reel '+(j+1)+' must reflect the saved choice')
  assert.deepEqual(await state(),phase)
 }
 const shut=async()=>{await click('close','.mtop');assert.equal(await p.locator('dialog[open]').count(),0)}
 const visit=async(a,expect=a,scope='nav')=>{await click(a,scope);await is(expect)}
 const begin=async()=>{
  assert.equal(await p.locator('body.atHome').count(),1)
  await click('begin')
  assert.equal(await p.locator('main .answer:visible').count(),3)
  assert.equal((await state()).started,true)
  await p.waitForTimeout(335)
 }
 const enableTools=async()=>{
  assert.equal(await p.locator('[data-a=scan]:visible').count(),0)
  await visit('settings','settings','header')
  await click('advanced','.mbody')
  await shut()
  assert.equal(await p.locator('[data-a=scan]:visible').count(),1)
 }
 // A native <summary> is also a control, independent of the button dispatcher.
 const reveal=async item=>{
  const summary=item.locator('summary')
  if(touch)await summary.tap()
  else await summary.click()
  assert.ok(await item.evaluate(e=>e.open))
  const clue=item.locator('p').last()
  assert.ok(await clue.isVisible())
  assert.ok((await clue.innerText()).trim())
  disclosures++
 }
 for(const a of ['language','sound']){
  await click(a,'.homeTools')
  await click(a,'.homeTools')
 }
 for(const a of ['help','settings','daily']){
  await visit(a,a,'')
  await shut()
 }
 await visit('endings','endings','')
 const stories=p.locator('dialog[open] details[data-story]')
 assert.equal(await stories.count(),8)
 for(const item of await stories.all()){
  await reveal(item)
  assert.equal(await item.locator('p').count(),1,'Locked endings show a clue only')
 }
 await shut()
 await begin()
 await enableTools()
 await visit('queue');await visit('journal','journal','.mbody')
 await visit('endings','endings','.mbody');await shut()
 await visit('badges');await visit('endings','endings','.mbody');await shut()
 // Header buttons with duplicate action IDs are independent physical targets.
 for(const idx of [0,1,2]){await click('stats','header',idx);await is('stats');await shut()}
 for(const [a,scope] of [['upgrades','header'],['help','header'],['settings','header'],['badges','nav'],['upgrades','nav'],['queue','nav'],['queue','main'],['book','nav']]){
   await visit(a,a,scope);if(a==='queue'||a==='book'){await click('close','.mbody');await is('play')}else await shut()
 }
 await click('language','header');await click('language','header')
 if(!touch){await click('sound','header');await click('sound','header')}
 await visit('settings','settings','header')
 for(const a of ['language','sound','still','quick']){for(let k=0;k<2;k++){await click(a,'.mbody');await is('settings')}}
 await visit('help','help','.mbody');await shut()
 await visit('settings','settings','header');await visit('reset','reset','.mbody')
 await click('close','.mbody');await is('play')
 await visit('daily');await click('switch','.mbody');assert.ok((await state()).daily)
 await visit('daily');await click('close','.mbody')
 await visit('daily');await visit('reset','reset','.mbody');await click('confirm','.mbody')
 await visit('story');await click('switch','.mbody');assert.equal((await state()).daily,false)
 await click('hint','main');await click('scan','main')
 assert.equal(await p.locator('.answer:disabled').count(),1)
 const progress=await state()
 await visit('settings','settings','header');await click('home','.mbody')
 await begin()
 assert.deepEqual(await state(),progress)
 for(let j=0;j<32;j++){
  const c1=H.cases[j],pre=before[j]
  await set(pre)
  if(touch&&j===0){
    await click('jump','main')
    await p.waitForFunction(()=>document.querySelector('main .facts').getBoundingClientRect().top<innerHeight)
    assert.deepEqual(await state(),pre)
  }
  if(j===0){
    await visit('settings','settings','header');await click('quick','.mbody');await shut()
    await replay(j,false);await shut()
    await visit('settings','settings','header');await click('quick','.mbody');await shut()
  }
  if([4,12,24].includes(j)){
    const count=H.slipCount(j)
    const sample=exhibits[j]
    assert.equal(sample.docs.length,count)
    // Check a deliberate miss and a correct pair at each difficulty. Every
    // paper is rendered and used by its own stable ID, despite shuffling.
    for(const ids of [[count-1,count-2],[0,1]]){
      await set(pre)
      await visit('inspect','inspect','main')
      const content=await p.locator('.mbody').textContent()
      assert.ok(content.includes(sample.ask[L]))
      assert.equal(await p.locator('.mbody [data-a^="mark:"]').count(),count)
      for(const [name,desc] of sample.docs)assert.ok(content.includes(name[L])&&content.includes(desc[L]))
      await click('mark:'+ids[0],'.mbody')
      assert.ok(await p.locator('.mbody [data-a=verify]').isDisabled())
      assert.deepEqual((await state()).marks,ids.slice(0,1))
      await click('mark:'+ids[0],'.mbody')
      assert.deepEqual((await state()).marks,[])
      for(const id of ids)await click('mark:'+id,'.mbody')
      await click('verify','.mbody')
      const checked=await state(),ok=ids[0]===0
      const gain=ok?Math.min(2,100-pre.trust):0
      assert.deepEqual(checked.checks[j],{ids,correct:ok,gain})
      assert.equal(checked.trust,pre.trust+gain)
      assert.equal(checked.paid,pre.paid)
      assert.ok(H.valid(checked))
      assert.ok((await p.locator('.mbody').textContent()).includes(sample.why[L]))
      await shut()
      await visit('inspect','inspect','main')
      assert.deepEqual(await state(),checked)
      assert.equal(await p.locator('.mbody [data-a=verify]:enabled').count(),0)
      await shut()
    }
    await set(pre)
  }
  assert.equal(await p.locator('.hintText small').textContent(),j<4?['Free','免费'][L]:['−30 pts','−30 分'][L])
  await click('hint','main')
  assert.ok((await p.locator('.tip').innerText()).includes(c1.hint[L]))
  await click('scan','main')
  assert.equal(await p.locator('.answer:disabled').count(),1)
  assert.ok(await p.locator('.answer').nth(H.order(pre).indexOf(0)).isEnabled())
  for(let i=0;i<3;i++){
    await set(pre)
    const id=H.order(pre)[i],amount=due[j]
    assert.equal(await p.locator('.answer span').nth(i).textContent(),c1.choices[id][L])
    await click('answer:'+i,'main')
    const post=await state()
    assert.equal(post.phase,'result',lang+' file '+(j+1)+' choice '+i)
    assert.equal(post.trust,Math.min(100,pre.trust+(id===0?3:j<4?-7:-17)))
    assert.equal(post.score-pre.score,id===0?100+Math.min(5,j)*10:0)
    assert.equal(post.coins-pre.coins,id===0?j>=2?13:10:2);assert.equal(post.paid-pre.paid,amount)
    assert.equal(post.history.at(-1).choice,id)
    assert.equal(post.history.at(-1).correct,id===0)
    const caption=(id===0?film[j].lines[3]:film[j].correction)[L]
    assert.equal(await p.locator('.departing figcaption').textContent(),caption,
      lang+' file '+(j+1)+' choice '+'ABC'[i]+' should tell the result of that decision')
    assert.equal(await p.locator('.outcome strong').textContent(),c1.choices[0][L])
    assert.equal(await p.locator('.outcome p').last().textContent(),c1.why[L])
    assert.equal(await p.locator('.recap b').textContent(),'$'+amount)
    const verdict=amount?['Paid now','本次赔付']:j===8?['Declined','拒赔']:['Pending','待处理']
    assert.equal(await p.locator('.recap>span').textContent(),verdict[L]+' $'+amount)
    assert.equal(await p.locator('.rewards [aria-label]').count(),3)
    assert.ok(H.valid(post))
    cases.push({id:j+1,lang,button:'ABC'[i],choice:c1.choices[id][L],correct:id===0,review:c1.choices[0][L],paid:amount,status:'PASS'})
  }
  // Inspect all three routes to every completed file, with mixed choices.
  const open=async scope=>{
   await visit('record:'+j,'record',scope)
   const desc=await p.locator('.mbody').innerText()
   assert.ok(desc.includes(c1.why[L])&&desc.includes(c1.facts[L])&&desc.includes(c1.rule[L]))
  }
  await open('main');await click('book','.mbody');await is('book');await open('.mbody');await shut()
  await visit('queue','queue','main');await open('.mbody')
  await replay(j,true);await shut()
  if(j%8===0)console.log(lang,'checked through file',j+1)
 }
 for(const [j,br] of breaks.entries()){
  const ex=extras[j]
  await set(br)
  await visit('journal','journal','main')
  assert.equal(await p.locator('.journal article').count(),j+1)
  assert.equal(await p.locator('.journal article strong').count(),j)
  await shut()
  for(let i=0;i<4;i++)for(let z=i+1;z<4;z++){
    await set(br);await visit('extra','extra','main')
    assert.equal(await p.locator('.mbody h3').first().innerText(),ex.title[L])
    await click('pin:'+i,'.mbody');assert.ok(await p.locator('[data-a=submit]').isDisabled())
    await click('pin:'+z,'.mbody')
    assert.equal(await p.locator('.evidence:disabled').count(),2)
    await click('submit','.mbody');const after=await state()
    assert.equal(after.coins-br.coins,z===1?8:0);assert.equal(after.trust,br.trust)
    assert.equal(await p.locator('.evidence:disabled').count(),4)
    assert.equal(await p.locator('.evidence.ok').count(),2)
    assert.ok((await p.locator('.mbody').innerText()).includes(ex.why[L]))
    await click('close','.mbody')
    pairs.push({shift:j+1,lang,documents:[ex.docs[i][L],ex.docs[z][L]],reward:after.coins-br.coins,status:'PASS'})
  }
 }
 for(let k=0;k<3;k++){
   await set(breaks[0]);await visit('upgrades','upgrades','main');await shut()
   await click('next:'+k,'main');assert.equal((await state()).plan,k)
 }
 // Each upgrade is purchased in a legitimate coin-rich pre-final state.
 for(let i=0;i<12;i++){
  const x=snap(before[24]),u=H.upgrades[i]
  await set(x);await visit('upgrades')
  if(u.need>=0){
   assert.ok(await p.locator('[data-a="buy:'+i+'"]').isDisabled())
   await click('buy:'+u.need,'.mbody')
  }
  const was=await state()
  await click('buy:'+i,'.mbody')
  assert.ok(await p.locator('[data-a="buy:'+i+'"]').isDisabled())
  const now=await state()
  assert.equal(now.coins,was.coins-u.cost)
  assert.ok(now.owned.includes(i));await shut()
 }
 await set(before[31]);await click('answer:'+H.order(before[31]).indexOf(0),'main')
 await click('next','main');await is('won')
 assert.equal(H.finale(await state()),'academy')
 await visit('journal','journal','main');await shut()
 await visit('endings','endings','main')
 const earned=p.locator('dialog[open] details[data-story=academy]')
 await reveal(earned)
 assert.equal(await earned.locator('p').count(),2,'Earned ending reveals its epilogue')
 await shut()
 const finished=await state()
 await visit('settings','settings','header');await click('home','.mbody')
 await click('begin');await is('won')
 assert.deepEqual(await state(),finished)
 await visit('book','book','main');await shut()
 await visit('badges');await shut()
 await visit('reset','reset','main');await click('confirm','.mbody');await is('play')
 assert.equal((await state()).history.length,0)
 assert.ok(await p.locator('[data-a=endings]').innerText().then(s=>s.includes('1/8')))
 await p.emulateMedia({reducedMotion:'no-preference'})
 await begin()
 await p.waitForTimeout(335)
 await click('answer:'+await p.evaluate(()=>H.order(s).indexOf(0)),'main')
 await p.waitForTimeout(2550)
 assert.equal(await p.locator('#fx i').count(),0)
 // Cleanly blocked storage exercises fallback, using a fresh document.
 await p.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get:()=>{throw new Error('storage blocked')}})})
 await p.reload()
 await begin()
 await enableTools()
 await visit('daily');await click('switch','.mbody');await visit('story');await click('switch','.mbody')
 assert.ok(await p.locator('[role=alert]').count())
 save('controls',actions);save('answers',cases);save('evidence',pairs)
 await c.close()
}
;(async()=>{
const b=await (apple?webkit:chromium).launch({headless:true,executablePath:apple?webkit.executablePath():exe})
try{
 console.log('Browser',b.version())
 for(let l of [0,1])await audit(b,l)
 assert.deepEqual(errs,[])
 assert.equal(cases.length,192);assert.equal(pairs.length,84)
 const ids=new Set(actions.map(x=>x.id))
 console.log({clicksAndTaps:actions.length,disclosures,ids:ids.size,verbs:new Set([...ids].map(x=>x.split(':')[0])).size,answers:cases.length,pairs:pairs.length})
 assert.equal(disclosures,18)
 for(const a of ['quick','advanced','inspect','verify','jump'])assert.ok(ids.has(a),a)
 for(let i=0;i<32;i++)assert.ok(ids.has('reel:'+i))
 for(let i=0;i<6;i++)assert.ok(ids.has('mark:'+i))
 assert.equal(ids.size,122) // 79 prior actions, 32 reels, 6 papers, 2 preferences, 3 additional controls
 console.log([...ids].sort().join(' '))
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})


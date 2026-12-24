'use strict'
// Run with node tests/controls.cjs. Set BROWSER=webkit for a second engine.
// Playwright drives every interaction. Engine checkpoints are used only
// to reach non-leading cases repeatedly without completing a new campaign.
const {chromium,webkit}=require('playwright'), {writeFileSync,existsSync}=require('fs')
const assert=require('node:assert/strict'),path=require('path'),{pathToFileURL}=require('url')
const H=require('../engine.js'),extras=require('../extras.js')
const source=pathToFileURL(path.resolve(__dirname,'../index.html')).href
const exe=process.env.CHROMIUM||(existsSync('/tmp/chromium')?'/tmp/chromium':undefined)
const apple=process.env.BROWSER==="webkit"
const save=(n,o)=>process.env.RESULTS_DIR&&writeFileSync(path.resolve(process.env.RESULTS_DIR,(apple?"webkit-":"")+n+'.json'),JSON.stringify(o,null,1))
const actions=[],errs=[],cases=[],pairs=[],snap=structuredClone
const before=[],breaks=[]
let game=H.start()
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
  await p.evaluate(input=>{if(modal.open)close();s=input;mode=s.daily?'daily':'story';save();render();window.scrollTo(0,0)},state)
 }
 const state=()=>p.evaluate(()=>s)
 const is=async name=>assert.equal(await p.evaluate(()=>modal.open?screen:s.phase),name)
 const click=async (a,scope='',nth=0)=>{
  const obj=p.locator((scope?scope+' ':'')+'button[data-a="'+a+'"]:visible').nth(nth)
  const meta=await obj.evaluate(e=>[e.getAttribute('aria-label')||e.innerText,e.closest('dialog')?screen:(e.closest('nav')?'nav':e.closest('header')?'header':s.phase),s.pos])
  if(touch)await obj.tap();else await obj.click()
  await p.evaluate(()=>navigator.locks?.request('claim-harbor-save',()=>{}))
  actions.push({lang,id:a,context:meta[1],label:meta[0],position:meta[2]+1})
 }
 const shut=async()=>{await click('close','.mtop');assert.equal(await p.locator('dialog[open]').count(),0)}
 const visit=async(a,expect=a,scope='nav')=>{await click(a,scope);await is(expect)}
 // Header buttons with duplicate action IDs are independent physical targets.
 for(const idx of [0,1,2]){await click('stats','header',idx);await is('stats');await shut()}
 for(const [a,scope] of [['upgrades','header'],['help','header'],['settings','header'],['badges','nav'],['upgrades','nav'],['queue','nav'],['queue','main'],['book','nav']]){
   await visit(a,a,scope);if(a==='queue'||a==='book'){await click('close','.mbody');await is('play')}else await shut()
 }
 await click('language','header');await click('language','header')
 if(!touch){await click('sound','header');await click('sound','header')}
 await visit('settings','settings','header')
 for(const a of ['language','sound','still']){for(let k=0;k<2;k++){await click(a,'.mbody');await is('settings')}}
 await visit('help','help','.mbody');await shut()
 await visit('settings','settings','header');await visit('reset','reset','.mbody')
 await click('close','.mbody');await is('play')
 await visit('daily');await click('switch','.mbody');assert.ok((await state()).daily)
 await visit('daily');await click('close','.mbody')
 await visit('daily');await visit('reset','reset','.mbody');await click('confirm','.mbody')
 await visit('story');await click('switch','.mbody');assert.equal((await state()).daily,false)
 await click('hint','main');await click('scan','main')
 assert.equal(await p.locator('.answer:disabled').count(),1)
 for(let j=0;j<32;j++){
  const c1=H.cases[j],pre=before[j]
  await set(pre)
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
    assert.equal(post.phase,'result');
    assert.equal(post.trust,Math.min(100,pre.trust+(id===0?3:-17)))
    assert.equal(post.score-pre.score,id===0?100+Math.min(5,j)*10:0)
    assert.equal(post.coins-pre.coins,id===0?j>=2?13:10:2);assert.equal(post.paid-pre.paid,amount)
    assert.equal(post.history.at(-1).choice,id)
    assert.equal(post.history.at(-1).correct,id===0)
    assert.equal(await p.locator('.outcome strong').textContent(),c1.choices[0][L])
    assert.equal(await p.locator('.outcome p').last().textContent(),c1.why[L])
    assert.equal(await p.locator('.recap b').textContent(),'$'+amount)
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
  await visit('queue','queue','main');await open('.mbody');await shut()
  if(j%8===0)console.log(lang,'checked through file',j+1)
 }
 for(const [j,br] of breaks.entries()){
  const ex=extras[j]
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
 await visit('book','book','main');await shut()
 await visit('badges');await shut()
 await visit('reset','reset','main');await click('confirm','.mbody');await is('play')
 assert.equal((await state()).history.length,0)
 await p.emulateMedia({reducedMotion:'no-preference'})
 await click('answer:'+await p.evaluate(()=>H.order(s).indexOf(0)),'main')
 await p.waitForTimeout(2550)
 assert.equal(await p.locator('#fx i').count(),0)
 // Cleanly blocked storage exercises fallback, using a fresh document.
 await p.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get:()=>{throw new Error('storage blocked')}})})
 await p.reload()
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
 console.log({clicksAndTaps:actions.length,ids:ids.size,verbs:new Set([...ids].map(x=>x.split(':')[0])).size,answers:cases.length,pairs:pairs.length})
 assert.equal(ids.size,75)
 console.log([...ids].sort().join(' '))
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})


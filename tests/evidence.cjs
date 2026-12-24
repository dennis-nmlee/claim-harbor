'use strict'
// A complete touch playthrough, including the optional two-document puzzles.
// Set SHOTS=1 to regenerate the README images from the game.
const {chromium}=require('playwright')
const {existsSync}=require('node:fs')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const H=require('../engine.js'), E=require('../extras.js')
const url=pathToFileURL(resolve(__dirname,'../index.html')).href
const executablePath=process.env.CHROMIUM || (existsSync(chromium.executablePath())?undefined:existsSync('/tmp/chromium')?'/tmp/chromium':undefined)
const errors=[]
async function shot(p,key){
 if(process.env.SHOTS!=='1')return
 await p.evaluate(()=>document.fonts.ready)
 await p.screenshot({path:resolve(__dirname,'../docs/'+key+'.jpg'),quality:88})
}
async function test(){
 const b=await chromium.launch({executablePath,headless:true})
 try{
  const d=await b.newPage({viewport:{width:1440,height:900},locale:'en-US',reducedMotion:'reduce'})
  d.on('pageerror',e=>errors.push(e.message))
  await d.goto(url)
  await d.locator('[data-a=begin]').click()
  await d.evaluate(()=>navigator.locks?.request('claim-harbor-save',()=>{}))
  await d.locator('.answer').first().waitFor()
  await shot(d,'desk')
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'zh-CN',deviceScaleFactor:2,reducedMotion:'reduce'})
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(url)
  const tap=async a=>{
   await p.locator('dialog[open] [data-a="'+a+'"],body:not(:has(dialog[open])) #app [data-a="'+a+'"]').first().tap({timeout:4000})
   await p.evaluate(()=>navigator.locks?.request('claim-harbor-save',()=>{}))
   if(a==='begin'||a.startsWith('next'))await p.waitForTimeout(335)
  }
  const state=()=>p.evaluate(()=>s)
  await tap('language')
  assert.equal(await p.locator('html').getAttribute('lang'),'en')
  await shot(p,'title')
  await tap('language')
  assert.equal(await p.locator('html').getAttribute('lang'),'zh-CN')
  await tap('begin')
  assert.equal((await state()).started,true)
  assert.equal(E.length,7)
  const sample=H.start()
  assert.equal(H.act(sample,'pin',0),false)
  for(let n=0;n<32;n++){
   const before=await state()
   assert.equal(before.pos,n)
   // This run uses the default experience. Unlocks should happen without
   // opening settings, at the first file where each tool can be used.
   const visible=a=>p.locator('#app [data-a="'+a+'"]:visible').count().then(n=>n>0)
   assert.equal(await visible('scan'),n>=2,'Scan at file '+(n+1))
   assert.equal(await visible('upgrades'),n>=3,'Shop at file '+(n+1))
   assert.equal(H.freeHint(before),n<4,'Free first-shift hints')
   if([3,4,8,12].includes(n)){
    await tap('upgrades')
    const ids=await p.locator('dialog .buy').evaluateAll(els=>els.map(el=>Number(el.dataset.a.split(':')[1])).sort((a,b)=>a-b))
    const starts=[3,3,3,3,8,8,8,8,4,12,4,12]
    assert.deepEqual(ids,starts.flatMap((pos,id)=>pos<=n?[id]:[]),'Upgrade reveal at file '+(n+1))
    await tap('close')
    assert.deepEqual(await state(),before)
   }
   if(n===4)await shot(p,'mobile')
   await tap('answer:'+H.order(before).indexOf(0))
   if(n===4)await shot(p,'decision')
   await tap('next')
   if(n%4!==3||n===31)continue
   const j=Math.floor(n/4),st=await state()
   assert.equal(st.phase,'break')
   if(j===6)await shot(p,'chapter')
   const ok=j%2===0
   const docs=E[j].docs
   assert.equal(new Set(docs.flat()).size,8)
   // Each of the six possible pairs, including the five rejected pairs.
   for(let i=0;i<4;i++)for(let k=i+1;k<4;k++){
     const copy=structuredClone(st)
     assert.ok(H.act(copy,'pin',i))
     assert.ok(!H.act(copy,'submit'))
     assert.ok(H.act(copy,'pin',k))
     assert.ok(!H.act(copy,'pin',[0,1,2,3].find(v=>v!==k&&v!==i)))
     assert.ok(H.act(copy,'submit'))
     assert.ok(H.valid(copy))
     assert.equal(copy.coins,st.coins+(k===1?8:0))
     assert.equal(copy.trust,st.trust)
     assert.ok(!H.act(copy,'submit'))
     assert.ok(!H.act(copy,'pin',i))
   }
   await tap('extra')
   await tap('pin:2')
   await tap('pin:2')
   await tap('pin:0')
   await p.reload()
   assert.deepEqual((await state()).pins,[0])
   await tap('extra')
   await tap('pin:'+(ok?1:3))
   if(j===0)await shot(p,'evidence')
   await tap('submit')
   const after=await state()
   assert.equal(after.packets[j].correct,ok)
   assert.equal(after.coins,st.coins+(ok?8:0))
   await p.reload()
   assert.deepEqual(await state(),after)
   await tap('extra')
   assert.equal(await p.locator('.evidence.ok').count(),2)
   assert.equal(await p.locator('.evidence:enabled').count(),0)
   await tap('close')
   if(j===0){await tap('upgrades');await tap('buy:0');await tap('close')}
   await tap('next:0')
  }
  assert.equal((await state()).phase,'won')
  assert.equal((await state()).paid,3221)
  assert.equal(H.finale(await state()),'archive')
  await shot(p,'finale')
  assert.deepEqual(errors,[])
  console.log('Passed 42 document pairs, 7 saved side quests and a full Chinese touch campaign')
 }finally{await b.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})


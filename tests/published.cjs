'use strict'
// Explicit network check. Run only after this revision has reached GitHub Pages.
// A local rehearsal uses node tests/published.cjs --local and a server on 8080.
// Use fresh, isolated profiles. Checkpoints never touch a player's own save.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {readFileSync,existsSync}=require('node:fs')
const {resolve}=require('node:path')
const {branches,checkpoint}=require('./story-ui.cjs')
const local=process.argv.includes('--local')
const base=local?'http://127.0.0.1:8080/':'https://dennis-nmlee.github.io/claim-harbor/'
const executablePath=process.env.CHROMIUM||(existsSync(chromium.executablePath())?undefined:'/tmp/chromium')

async function journey(browser,width,height,locale){
 const touch=width<600,lang=Number(locale==='zh-CN')
 const ctx=await browser.newContext({locale,viewport:{width,height},hasTouch:touch,isMobile:touch})
 assert.deepEqual(await ctx.cookies(),[])
 const page=await ctx.newPage(),errors=[],bodies=new Map()
 page.setDefaultTimeout(15000)
 page.on('pageerror',err=>errors.push(err.message))
 page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
 page.on('response',res=>{
   if(!res.url().startsWith(base)||res.status()!==200){errors.push([res.status(),res.url()]);return}
   const file=res.url().slice(base.length).split('?')[0]||'index.html'
   if(!/^(?:assets\/)?[\w.-]+$/.test(file))throw Error('Unexpected file '+file)
   if(!bodies.has(file))bodies.set(file,res.body().then(data=>data.equals(readFileSync(resolve(__dirname,'..',file)))).catch(()=>false))
 })
 const hit=async selector=>{
   const button=page.locator(selector).first()
   if(touch)await button.tap()
   else await button.click()
   await page.evaluate(()=>navigator.locks?.request('claim-harbor-save',()=>{}))
 }
 const act=a=>hit('[data-a="'+a+'"]')
 const idle=()=>page.waitForLoadState('networkidle',{timeout:60000})
 const resp=await page.goto(base,{waitUntil:'load',timeout:60000})
 assert.equal(resp.status(),200)
 await page.locator('[data-a=begin]').waitFor()
 await page.evaluate(()=>document.fonts.ready)
 console.log(base,width,height,locale,await page.locator('h1').innerText())
 await act('endings')
 assert.equal(await page.locator('.sealed').count(),8)
 await hit('dialog [data-a=close]')
 await act('begin')
 await idle()
 assert.equal(await page.locator('.answer').count(),3)
 assert.ok(await page.locator('[data-shot="0"]').isVisible())
 for(let i=0;i<32;i++){
   await page.locator('[data-shot="'+i*4+'"]').waitFor()
   if(i===1){
     const name=await page.locator('h1').innerText()
     await page.reload({waitUntil:'load',timeout:60000})
     assert.equal(await page.locator('h1').innerText(),name)
     await act('language')
     assert.equal(await page.locator('html').getAttribute('lang'),lang?'en':'zh-CN')
     await act('settings');await hit('dialog [data-a=home]')
     await act('daily');await act('switch');await act('scan')
     assert.equal(await page.locator('.answer:disabled').count(),1)
     await hit('nav [data-a=story]');await act('switch')
     await act('language')
     assert.equal(await page.locator('h1').innerText(),name)
   }
   if(touch)await act('jump')
   if(i===4||i===30){
     await act('inspect');await act('mark:0');await act('mark:1');await act('verify')
     assert.ok(await page.evaluate(()=>s.checks[s.pos].correct))
     await hit('dialog .mbody [data-a=close]')
   }
   if(i===4){
     assert.match(await page.locator('.hintText').innerText(),/−30/)
     await hit('main [data-a=queue]');await act('journal')
     assert.equal(await page.locator('.journal article small').count(),0)
     await hit('dialog [data-a=close]')
   }
   await page.waitForTimeout(345)
   await act('answer:'+await page.evaluate(()=>H.order(s).indexOf(0)))
   assert.ok(await page.locator('[data-shot="'+(4*i+3)+'"]').isVisible())
   assert.ok(await page.locator('.good .stamp').isVisible())
   if(i===2)assert.match(await page.locator('.recap>span').innerText(),/Pending|待处理/)
   if(i===8)assert.match(await page.locator('.recap>span').innerText(),/Declined|拒赔/)
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   await page.waitForTimeout(335)
   await act('next')
   if(i%4===3&&i<31)await act('next:'+(touch?0:1))
 }
 await idle()
 await page.reload({waitUntil:'load',timeout:60000})
 assert.equal(await page.locator('.finale').getAttribute('data-ending'),touch?'community':'academy')
 assert.equal(await page.evaluate(()=>s.paid),3221)
 assert.equal(await page.evaluate(()=>s.right),32)
 console.log('Complete campaign, $3,221 after review, 32/32',await page.locator('h1').innerText())
 // Exercise each decisive input and the resulting save against the deployed
 // scripts. Preceding moves are made by the local decision engine.
 for(const [ending,titles] of Object.entries(branches)){
   const {before,input,after}=checkpoint(ending)
   await page.evaluate(state=>{
     localStorage.setItem('harbor-story',JSON.stringify(state))
     restore('story',true)
     render(true)
   },before)
   assert.deepEqual(await page.evaluate(()=>s),before)
   await act('answer:'+input)
   await page.waitForTimeout(335)
   await act('next')
   assert.equal(await page.locator('.finale').getAttribute('data-ending'),ending)
   assert.equal(await page.locator('.finale h1').textContent(),titles[lang])
   assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('harbor-story'))),after)
 }
 await page.reload({waitUntil:'load',timeout:60000})
 await hit('main [data-a=endings]')
 assert.equal(await page.locator('.gallery .found').count(),8)
 await idle()
 assert.deepEqual(errors,[])
 for(const file of ['index.html','desk.css','game.js','story.js','engine.js','cinema.js','plot.js','receipts.js',
    'assets/credits.webp',...Array.from({length:8},(_,i)=>'assets/day'+(i+1)+'.webp')])assert.ok(bodies.has(file),file)
 for(const [file,result] of bodies)assert.ok(await result,'File mismatch '+file)
 console.log('All eight branch endings, gallery reload and',bodies.size,'byte-verified files passed',locale)
 await ctx.close()
}

;(async()=>{
 const proxy=!local&&process.env.HTTPS_PROXY?{server:process.env.HTTPS_PROXY}:undefined
 const b=await chromium.launch({executablePath,headless:true,proxy})
 try{
   await journey(b,390,844,'zh-CN')
   await journey(b,1440,900,'en-US')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})


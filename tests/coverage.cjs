'use strict'
// Function-boundary coverage across isolated sessions. Count each source span once.
// This targeted test includes synthetic fallback conditions. It complements the
// separate selector sweep, which uses pointer and touchscreen events.
const {chromium}=require('playwright'),fs=require('fs'),{resolve}=require('path'),{pathToFileURL}=require('url')
const exe=process.env.CHROMIUM||(fs.existsSync('/tmp/chromium')?'/tmp/chromium':undefined)
const src=pathToFileURL(resolve(__dirname,'../index.html')).href
const dict=new Map()
async function collect(p,pass){
 for(const row of await p.coverage.stopJSCoverage()){
  const file=row.url.split('/').pop()
  if(!['engine.js','icons.js','game.js','art.js','cases.js','extras.js','story.js','cinema.js','plot.js','receipts.js','desk.js'].includes(file))continue
  for(const fn of row.functions){
   const {startOffset:start,endOffset:end,count}=fn.ranges[0]
   if(start===0&&!fn.functionName)continue
   const key=file+'#'+start+'-'+end
   const line=row.source.slice(0,start).split('\n').length
   if(!dict.has(key))dict.set(key,{file,line,name:fn.functionName||'(callback)',start,end,excerpt:row.source.slice(start,Math.min(start+65,end)).replaceAll('\n',' '),sessions:[]})
   if(count>0)dict.get(key).sessions.push(pass)
  }
 }
}
async function test(){
 const b=await chromium.launch({executablePath:exe,headless:true})
 try{
 for(const pass of ['story','daily','fallback']){
 const p=await b.newPage({viewport:{width:1440,height:900}})
 await p.coverage.startJSCoverage()
 if(pass==='fallback')await p.addInitScript(()=>{
   Object.defineProperty(window,'localStorage',{get(){throw new Error('storage disabled')}})
 })
 if(pass==='fallback')await p.route('**/desk.css',route=>route.abort())
 await p.goto(src)
 await p.locator('[data-a=endings]').first().click()
 await p.keyboard.press('Escape')
 await p.locator('[data-a=begin]').click()
 await p.evaluate(()=>navigator.locks?.request('claim-harbor-save',()=>{}))
 await p.locator('header [data-a=settings]').click()
 await p.locator('dialog [data-a=advanced]').click()
 await p.locator('dialog [data-a=quick]').click()
 await p.locator('dialog [data-a=quick]').click()
 await p.keyboard.press('Escape')
 await p.locator('header [data-a=help]').click()
 await p.keyboard.press('Escape')
 if(pass==='fallback'){
  await p.evaluate(()=>{document.querySelector('audio').src='data:audio/wav;base64,AA==';run('sound');run('daily');run('switch');run('story');run('switch')})
  await p.waitForTimeout(4800)
 }else{
 await p.evaluate(daily=>{
  document.dispatchEvent(new Event('visibilitychange'))
  if(daily){run('daily');run('switch')}
  for(const a of ['stats','queue','book','badges','daily','settings','help','upgrades']){run(a);run('close')}
  run('language');run('language')
  run('settings');run('still');run('still');run('close')
  if(!daily){run('settings');run('home');run('begin')}
  run('sound');run('sound')
  run('hint');run('scan')
  for(let j=0;j<s.deck.length;j++){
   if(!H.valid(s))throw Error('rejected checkpoint')
   if(!daily&&j===0){run('jump');run('reel:0');run('close')}
   if(!daily&&(j===4||j===12)){
    run('inspect')
    run('mark:0');run('mark:0');run('mark:0');run(j===4?'mark:1':'mark:3')
    run('verify')
    if(!s.checks||s.checks[j].correct!==(j===4)||!H.valid(s))throw Error('Failed paper check')
    run('close')
   }
   if(j===4&&daily){run('upgrades');run('buy:0');run('close')}
   if(j===12){run('upgrades');run('buy:8');run('buy:9');run('close')}
   if(j===31){run('scan');run('upgrades');run('close')}
   run('answer:'+H.order(s).indexOf(0))
   run('record:'+s.pos)
   if(!daily){run('reel:'+s.pos);run('record:'+s.pos)}
   run('book');run('close')
   run('next')
   if(s.phase==='break'){
    if(!daily){
     run('queue');run('journal');run('endings');run('close')
     run('extra');run('pin:0');run('pin:1');run('submit');run('close')
     if(!H.valid(s))throw Error('rejected side puzzle')
    }
    run('next:2')
   }
  }
  run('stats');run('close')
  run('badges');run('close')
  if(!daily){run('journal');run('close');run('endings');run('close')}
  run('reset');run('confirm')
  if(!daily)run('begin')
 },pass==='daily')
 // Simulate a browser that exposes the lock manager but denies access.
 if(pass==='daily')await p.evaluate(()=>{
   Object.defineProperty(navigator,'locks',{value:{request(){return Promise.reject(new DOMException('Denied','SecurityError'))}}})
 })
 await p.keyboard.press('b')
 await p.locator('.outcome').waitFor()
 await p.waitForFunction(()=>!document.querySelector('#notice').textContent)
 await p.keyboard.press('Enter')
 await p.locator('.answer').first().waitFor()
 }
 await collect(p,pass);await p.close()
 }
 const all=[...dict.values()].sort((a,b)=>a.file.localeCompare(b.file)||a.start-b.start)
 if(process.env.COVERAGE_FILE)fs.writeFileSync(process.env.COVERAGE_FILE,JSON.stringify(all,null,2))
 for(const f of [...new Set(all.map(x=>x.file))]){
  const rows=all.filter(x=>x.file===f),named=rows.filter(x=>x.name!=='(callback)')
  console.log(f,'functions',rows.filter(x=>x.sessions.length).length,'of',rows.length,'named',named.filter(x=>x.sessions.length).length,'of',named.length)
 }
 console.log('Unreached',all.filter(x=>!x.sessions.length))
 console.log('Overall functions called',all.filter(x=>x.sessions.length).length,'of',all.length)
 if(!all.length||all.some(x=>!x.sessions.length))throw Error('Missing function coverage')
 }finally{await b.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})


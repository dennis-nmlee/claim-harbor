'use strict'
// Mobile regression. Safe areas are simulated through the live CSS variables.
// Run with node tests/mobile.cjs and BROWSER=webkit node tests/mobile.cjs.
const assert=require('node:assert/strict')
const {existsSync}=require('node:fs')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium,webkit}=require('playwright')
const url=pathToFileURL(resolve(__dirname,'../index.html')).href
const engine=process.env.BROWSER==='webkit'?webkit:chromium
const executablePath=engine===webkit?webkit.executablePath():process.env.CHROMIUM||
  (existsSync(engine.executablePath())?undefined:'/tmp/chromium')
const sizes=[
  // width, height, left and right inset, top inset, bottom inset
  [280,653], [296,690], [320,480], [390,844,0,47,34], [430,932,0,59,34],
  [530,320], [812,375,44,0,21], [852,393,59,0,21], [932,430,59,0,21]
]
const errors=[]
const settle=p=>p.evaluate(()=>navigator.locks?.request('claim-harbor-save',()=>{}))
async function open(b,width,height){
  const p=await b.newPage({viewport:{width,height},locale:'en-US',isMobile:true,hasTouch:true,reducedMotion:'reduce'})
  p.on('pageerror',err=>errors.push(err.message))
  p.setDefaultTimeout(5000)
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready)
  return p
}
async function inspect(b){
  const p=await open(b,390,844)
  let checks=0
  for(const [width,height,side=0,top=0,bottom=0] of sizes){
    await p.setViewportSize({width,height})
    for(const cn of [false,true]){
      const report=await p.evaluate(({width,height,side,top,bottom,cn})=>{
        const html=document.documentElement
        for(const [edge,inset] of Object.entries({left:side,right:side,top,bottom}))
          html.style.setProperty('--safe-'+edge,inset+'px')
        const issues=[]
        let count=0
        function probe(name){
          const scope=modal.open?modal:app
          const check=(ok,item)=>{if(!ok)issues.push(name+' · '+item)}
          check(html.scrollWidth<=width+1&&scope.scrollWidth<=scope.clientWidth+1,'page overflow')
          check(!scope.getAnimations({subtree:true}).length,'reduced motion')
          for(const el of scope.querySelectorAll('button,summary')){
            if(!el.offsetHeight)continue
            const r=el.getBoundingClientRect(),label=el.dataset.a||'summary'
            check(r.left>=side-.5&&r.right<=width-side+.5,label+' intersects a side inset')
            check(el.disabled||(r.height>=43.8&&r.width>=43.8),label+' under 44px')
            check(el.scrollWidth<=el.clientWidth+2&&el.scrollHeight<=el.clientHeight+2,label+' clipped')
            if(el.closest('header,.homeTools'))check(r.top>=top-.5,label+' intersects the top inset')
          }
          if(atHome())check(document.querySelector('[data-a=begin]').getBoundingClientRect().bottom<=height-bottom+1,'start below fold')
          if(modal.open){
            const r=modal.getBoundingClientRect()
            check(r.top>=top-.5&&r.bottom<=height-bottom+.5,'dialog outside safe area')
          }
          count++
        }
        s=H.start();zh=cn;browseTitle=false;advanced=quick=false
        render(true);probe('title')
        s.started=true;render(true);probe('first')
        for(let i=0;i<27;i++){
          H.act(s,'answer',H.order(s).indexOf(0));H.act(s,'next')
          if(s.phase==='break')H.act(s,'next',1)
        }
        H.act(s,'hint');H.act(s,'scan');render(true);probe('late')
        for(const key of ['settings','stats','upgrades','book','inspect','endings','queue','help','daily']){
          panel(key);probe(key);close()
        }
        H.act(s,'answer',H.order(s).indexOf(0));render(true);probe('review')
        H.act(s,'next');render(true);probe('staffing')
        panel('extra');probe('puzzle');close()
        H.act(s,'next',1)
        for(let i=0;i<3;i++){H.act(s,'answer',H.order(s).indexOf(0));H.act(s,'next')}
        H.act(s,'answer',H.order(s).indexOf(1));render(true);probe('corrected')
        H.act(s,'next');render(true);probe('ending')
        return {issues,count}
      },{width,height,side,top,bottom,cn})
      assert.deepEqual(report.issues,[],[width,height,cn?'zh':'en',...report.issues].join(' '))
      checks+=report.count
    }
  }
  await p.close()
  return checks
}
// When the first incorrect answer scrolls away on a tablet, the Casebook
// can land directly under the user's finger. The second tap must be ignored.
async function repeatedTap(b){
  const p=await open(b,768,1024)
  const {x,y}=await p.evaluate(()=>{
    run('begin')
    const first=document.querySelector('.answer')
    first.scrollIntoView({block:'nearest'})
    const r=first.getBoundingClientRect()
    window.taps=[]
    document.addEventListener('click',e=>window.taps.push([e.timeStamp,e.target.closest('[data-a]')?.dataset.a]),true)
    return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)}
  })
  const tap=()=>p.touchscreen.tap(x,y)
  await tap();await settle(p)
  await p.locator('.outcome').waitFor()
  await tap();await settle(p)
  const result=await p.evaluate(()=>({taps:window.taps,phase:s.phase,reviewed:s.history.length,open:modal.open}))
  assert.deepEqual(result.taps.map(t=>t[1]),['answer:0','book'],'Check the tablet overlap geometry')
  assert.ok(result.taps[1][0]-result.taps[0][0]<320,'Real input gap exceeded the repeat limit')
  assert.deepEqual([result.phase,result.reviewed,result.open],['result',1,false])
  await p.waitForTimeout(330)
  await tap();await settle(p)
  assert.equal(await p.evaluate(()=>screen),'book','A deliberate later tap must still work')
  await p.close()
}
;(async()=>{
  const b=await engine.launch({executablePath,headless:true})
  try{
    await repeatedTap(b)
    const count=await inspect(b)
    assert.deepEqual(errors,[])
    console.log(engine.name(),b.version(),count,'views in English and Chinese, simulated safe areas, reduced motion and tablet double taps passed')
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

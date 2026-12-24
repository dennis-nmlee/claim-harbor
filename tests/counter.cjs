'use strict'
// node tests/counter.cjs   or   BROWSER=webkit node tests/counter.cjs
// Playwright serves the shipped files from memory under an isolated origin.
// This keeps canvas pixel checks same-origin and makes no network requests.
const assert=require('node:assert/strict')
const {existsSync}=require('node:fs')
const {resolve}=require('node:path')
const {chromium,webkit}=require('playwright')
const H=require('../engine.js'),film=require('../cinema.js'),receipts=require('../receipts.js')
const engine=process.env.BROWSER==='webkit'?webkit:chromium
const executablePath=engine===webkit?webkit.executablePath():process.env.CHROMIUM||
  (existsSync(chromium.executablePath())?undefined:existsSync('/tmp/chromium')?'/tmp/chromium':undefined)
const origin='https://claim-harbor.test/'
const endings=['beacon','archive','community','academy','crew','harbor','apprentice','relief']

async function run(browser,locale){
  const zh=locale==='zh-CN',lang=Number(zh),errors=[]
  const p=await browser.newPage({locale,isMobile:true,hasTouch:true,reducedMotion:'reduce',
    viewport:zh?{width:390,height:844}:{width:320,height:568}})
  p.setDefaultTimeout(8000)
  p.on('pageerror',err=>errors.push(err.message))
  await p.route('**/*',route=>{
    const url=route.request().url()
    const asset=url.slice(origin.length)
    if(url.startsWith(origin)&&/^(assets\/)?[\w.-]+\.(html|css|js|woff|webp|svg|wav)$/.test(asset)){
      return route.fulfill({path:resolve(__dirname,'..',asset)})
    }
    errors.push('Unexpected URL '+url)
    return route.abort()
  })
  await p.goto(origin+'index.html')
  const dialog=p.locator('dialog[open]')
  const find=a=>p.locator('dialog[open] [data-a="'+a+'"]:visible,body:not(:has(dialog[open])) #app [data-a="'+a+'"]:visible').first()
  const state=()=>p.evaluate(()=>s)
  const shots=where=>p.locator(where+' [data-shot]').evaluateAll(nodes=>nodes.map(node=>node.dataset.shot))
  const text=sel=>p.locator(sel).first().textContent()
  let taps=0
  async function tap(a){
    await find(a).tap()
    taps++
    await p.evaluate(()=>navigator.locks?.request('claim-harbor-save',()=>{}))
    assert.deepEqual(errors,[])
  }
  async function act(a){
    const g=await state(),[action,n]=a.split(':')
    assert.ok(H.act(g,action,n===undefined?undefined:Number(n)),a)
    await tap(a)
    assert.deepEqual(await state(),g,'Wrong effect for '+a)
    assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('harbor-story'))),g,'Autosave '+a)
    return g
  }
  async function reload(){
    const before=await state()
    await p.reload()
    assert.deepEqual(await state(),before)
    assert.deepEqual(errors,[])
  }
  async function tools(enabled){
    assert.equal(await find('scan').count(),Number(enabled))
    assert.equal(await find('upgrades').count(),Number(enabled))
    assert.equal(await find('jump').count(),Number(!enabled))
    assert.deepEqual(await shots('main'),enabled?[]:['0','1','2'])
    assert.equal(await find('reel:0').count(),Number(enabled))
    assert.equal(await p.locator('.answer').count(),3)
  }
  async function settings(enable){
    await tap('settings')
    for(const a of ['advanced','quick']){
      await tap(a)
      assert.equal(await find(a).locator('b').innerText(),zh?(enable?'开':'关'):(enable?'On':'Off'))
    }
    await tap('close')
    await tools(enable)
    await reload()
    await tools(enable)
  }
  async function decide(){
    // Respect the intentional 320ms duplicate-tap guard after a file change.
    await p.waitForTimeout(335)
    const g=await act('answer:'+H.order(await state()).indexOf(0))
    assert.deepEqual(await shots('main'),[String(4*g.pos+3)])
    await act('next')
  }
  async function replay(i,completed){
    await tap('reel:'+i)
    assert.equal(await text('#modalName'),film[i].title[lang])
    const lines=film[i].lines.slice(0,completed?4:3)
    assert.deepEqual(await dialog.locator('figcaption').allTextContents(),lines.map(l=>l[lang]))
    assert.deepEqual(await shots('dialog'),lines.map((_,k)=>String(i*4+k)))
  }
  assert.deepEqual(await shots('#app'),['c0'])
  await tap('begin')
  const opening=await state()
  assert.equal(opening.started,true)
  await tools(false)
  assert.equal(await find('jump').innerText(),zh?'接过材料':'Take the file')
  await tap('jump')
  const jumped=await p.evaluate(()=>{
    const rect=document.querySelector('main h1').getBoundingClientRect()
    return scrollY>0&&rect.top>=0&&rect.bottom<=innerHeight
  })
  assert.ok(jumped,'Jump did not bring the member into view')
  assert.deepEqual(await state(),opening)
  await settings(true)
  await replay(0,false)
  await tap('close')
  await tap('upgrades')
  assert.equal(await dialog.locator('.buy').count(),H.upgrades.length)
  await tap('close')
  await settings(false)
  assert.deepEqual(await state(),opening)
  // Reload and preference changes both rebuild the file. Jump must still
  // transfer focus to its heading, including for keyboard/screen reader users.
  await tap('jump')
  assert.ok(await p.evaluate(()=>document.activeElement===document.querySelector('main .identity h1')),
    'Jump did not focus the member name after settings and reload')

  // Reach a returning member through the opening four decisions.
  for(let i=0;i<4;i++){
    assert.equal(await find('scan').count(),Number(i>=2))
    assert.equal(await find('upgrades').count(),Number(i>=3))
    assert.equal(await find('inspect').count(),0)
    await decide()
  }
  const day2=await act('next:1')
  assert.equal(day2.pos,4)
  await tap('record:2')
  assert.match(await text('#modalName'),/#003/)
  const prior=await text('dialog .facts p')
  await replay(2,true)
  await tap('record:2')
  assert.equal(await text('dialog .facts p'),prior)
  await tap('close')
  assert.deepEqual(await state(),day2)

  // The same paper stays marked after refresh and language changes.
  await tap('inspect')
  assert.equal(await text('dialog .mbody p'),receipts[4].ask[lang])
  await act('mark:1')
  assert.ok(await find('verify').isDisabled())
  await reload()
  for(const l of [1-lang,lang]){
    await tap('settings');await tap('language');await tap('close')
    await tap('inspect')
    assert.equal(await text('dialog .mbody p'),receipts[4].ask[l])
    assert.equal(await find('mark:1').getAttribute('aria-pressed'),'true')
    assert.ok(await find('verify').isDisabled())
    if(l!==lang)await tap('close')
  }
  await act('mark:2')
  assert.ok(await find('mark:0').isDisabled())
  await act('mark:2')
  await act('mark:0')
  const checked=await act('verify')
  assert.equal(checked.trust,day2.trust+2)
  assert.equal(checked.paid,day2.paid)
  assert.equal(await text('#receiptResult p'),receipts[4].why[lang])
  await tap('close')
  await reload()
  await tap('inspect')
  assert.equal(await dialog.locator('[data-a=verify]').count(),0)
  assert.equal(await dialog.locator('.slip:disabled').count(),4)
  // A stale second submission must be inert even if queued after rendering.
  await p.evaluate(()=>dispatch('verify'))
  await p.evaluate(()=>navigator.locks?.request('claim-harbor-save',()=>{}))
  assert.deepEqual(await state(),checked)
  await tap('close')
  await decide()
  const next=await state()
  assert.equal(next.pos,5)
  assert.equal(next.paid,checked.paid+H.current(checked).paid)
  assert.equal(next.checks[5],null)
  await tap('inspect')
  await act('mark:0');await act('mark:2')
  const miss=await act('verify')
  assert.equal(miss.trust,next.trust)
  assert.equal(miss.checks[5].correct,false)
  assert.equal(await text('#receiptResult p'),receipts[5].why[lang])
  await tap('close')
  await reload()

  const gallery=await p.evaluate(auditFrames,endings)
  assert.deepEqual(gallery,{frames:137,sheets:9,distinctCrops:137})
  let papers=0
  for(const [width,height] of [[320,568],[390,844],[844,390],[1440,900]]){
    await p.setViewportSize({width,height})
    const n=await p.evaluate(auditDocuments)
    assert.equal(n,140)
    papers+=n
  }
  assert.deepEqual(errors,[])
  await p.close()
  console.log(locale,{taps,papers,...gallery})
}

// Run inside the browser. Only use engine moves to reach sanctioned frames.
// Check the visible DOM, including real CSS computed after loading desk.css.
async function auditFrames(endings){
  await document.fonts.ready
  const ids=new Set(),crops=new Set(),sheets=new Map()
  const check=(ok,label)=>{if(!ok)throw Error('Frame '+label)}
  const move=(a,n)=>check(H.act(s,a,n),'invalid move '+a+' on '+s.pos)
  async function readShots(expected){
    render(true)
    const shots=[...document.querySelectorAll('#app [data-shot]')]
    check(shots.length===expected.length,'count at '+expected)
    for(const [i,id] of expected.entries()){
      const shot=shots[i],el=shot.firstElementChild,style=getComputedStyle(el)
      check(shot.dataset.shot===id&&!ids.has(id),'missing or repeated '+id)
      ids.add(id)
      const final=id[0]==='c',index=final?Number(id.slice(1)):Number(id)
      const size=final?3:4,cell=index%(size*size),col=cell%size,row=Math.floor(cell/size)
      const file=final?'credits':'day'+(1+Math.floor(index/16))
      const url=new URL('assets/'+file+'.webp',location.href).href
      check(style.backgroundImage.includes(url),'sheet '+id)
      const [x,y]=style.backgroundPosition.split(' ').map(parseFloat)
      check(Math.abs(x-col*100/(size-1))<.001&&Math.abs(y-row*100/(size-1))<.001,'offset '+id)
      check(style.backgroundSize===size*100+'% '+size*100+'%','scale '+id)
      const box=shot.getBoundingClientRect(),pic=el.getBoundingClientRect()
      check(box.width>0&&box.height>0&&getComputedStyle(shot).overflow==='hidden'&&
        pic.left<=box.left+1&&pic.right>=box.right-1&&pic.top<=box.top+1&&pic.bottom>=box.bottom-1,'crop '+id)
      if(!final){
        const caption=shot.nextElementSibling.textContent
        check(caption===L(Cinema[Math.floor(index/4)].lines[index%4]),'caption '+id)
      }
      if(!sheets.has(url)){
        const img=new Image()
        img.src=url
        await img.decode()
        check(img.naturalWidth/size>=300&&img.naturalHeight/size>=160,'decode '+url)
        sheets.set(url,img)
      }
      // Compare small thumbnails from the actual decoded pixels. Repeated
      // CSS offsets are checked separately above, even between different days.
      const image=sheets.get(url),w=image.naturalWidth/size,h=image.naturalHeight/size
      const canvas=document.createElement('canvas')
      canvas.width=48;canvas.height=27
      canvas.getContext('2d').drawImage(image,w*col,h*row,w,h,0,0,48,27)
      crops.add(canvas.toDataURL())
    }
  }
  s=H.start(17)
  await readShots(['c0'])
  s.started=true
  for(let i=0;i<32;i++){
    check(s.pos===i&&s.phase==='play'&&H.valid(s),'claim '+i)
    await readShots([0,1,2].map(k=>String(i*4+k)))
    move('answer',H.order(s).indexOf(0))
    await readShots([String(4*i+3)])
    move('next')
    if(s.phase==='break')move('next',1)
  }
  // Cover and the eight epilogues use the nine cells of a different sheet.
  for(const [j,key] of endings.entries()){
    s=H.start(17)
    s.started=true
    const plan=({community:0,academy:1,crew:2,relief:2})[key]
    const puzzles=({beacon:5,archive:4})[key]||0
    const missFrom=({apprentice:0,relief:10})[key]??32
    for(let step=0;step<40&&!H.finale(s);step++){
      if(s.phase==='break'){
        const shift=H.packetIndex(s)
        if(shift<puzzles){move('pin',0);move('pin',1);move('submit')}
        if(key==='crew'&&shift===3)for(let u=0;u<4;u++)move('buy',u)
        move('next',plan??shift%3)
      }else{
        move('answer',H.order(s).indexOf(Number(s.pos>=missFrom)))
        move('next')
      }
    }
    check(H.finale(s)===key&&H.valid(s),'unreachable ending '+key)
    await readShots(['c'+(j+1)])
    check(document.querySelector('.summary').dataset.ending===key,'epilogue '+key)
  }
  return {frames:ids.size,sheets:sheets.size,distinctCrops:crops.size}
}

async function auditDocuments(){
  await document.fonts.ready
  s=H.start(17)
  s.started=true
  let inspected=0
  for(let i=0;i<32;i++){
    if(i>=4){
      render(true)
      run('inspect')
      const slips=[...document.querySelectorAll('dialog[open] .slip')]
      if(slips.length!==H.slipCount(i))throw Error('Paper count at '+i)
      for(const el of slips){
        const id=Number(el.dataset.a.split(':')[1]),rect=el.getBoundingClientRect()
        const labels=Receipts[i].docs[id].map(L)
        if(!labels.every(label=>el.textContent.includes(label))||rect.width<44||rect.height<44||
           rect.left<0||rect.right>innerWidth+1||el.scrollWidth>el.clientWidth+1){
          throw Error('Paper '+id+' on claim '+(i+1)+' at '+innerWidth+'px')
        }
        inspected++
      }
      close()
    }
    H.act(s,'answer',H.order(s).indexOf(0));H.act(s,'next')
    if(s.phase==='break')H.act(s,'next',1)
  }
  return inspected
}

;(async()=>{
  const browser=await engine.launch({executablePath,headless:true})
  try{
    console.log(engine.name(),browser.version())
    await Promise.all(['en-US','zh-CN'].map(locale=>run(browser,locale)))
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

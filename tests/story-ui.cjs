'use strict'
// node tests/story-ui.cjs or BROWSER=webkit node tests/story-ui.cjs.
// Each checkpoint is a legal game stopped before a choice. The browser
// resolves the choice, saves, reloads and verifies the visible consequence.
const assert=require('node:assert/strict')
const {existsSync}=require('node:fs')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium,webkit}=require('playwright')
const H=require('../engine.js')
const local=pathToFileURL(resolve(__dirname,'../index.html')).href
const target=process.env.BROWSER==='webkit'?webkit:chromium
const executablePath=target===webkit?webkit.executablePath():process.env.CHROMIUM||
  (existsSync(chromium.executablePath())?undefined:existsSync('/tmp/chromium')?'/tmp/chromium':undefined)

const branches={
  apprentice:['Back to the training room','回到培训室'],
  relief:['The relief shift','交班时刻'],
  harbor:['The morning ferry','早班船'],
  community:['The pier stays open','码头服务台'],
  academy:['A training desk','新人的第一课'],
  crew:['Two sets of keys','两串钥匙'],
  archive:['The eighth receipt','第八张收据'],
  beacon:['A light across the bay','海湾两岸的灯']
}
// Each chapter remembers one particular claim, independently of the perk.
const callbacks=[
  [2,'Zoe catches','A reviewer catches','佐伊赶上','复核员在码头'],
  [6,'June slips','A reviewer rewrites','琼把','复核员改写'],
  [11,'Lily leaves','The review desk','莉莉的','复核台发现'],
  [12,'Noor’s file','Noor almost','医院补交','努尔差点'],
  [18,'Noor reads','A second calculation','努尔看懂','复算后'],
  [20,'You flag','Your reviewer','你把八张','复核员重查'],
  [24,'June brings','An appeal reviewer','琼带来','申诉复核员']
]
const mixed=[0,1,2,0,1,2,0]
function checkpoint(branch,stopAtBreak=-1,miss=-1,lateFailure=false){
  const game=H.start(17)
  game.started=true
  const plan={community:0,academy:1,crew:2,relief:2}[branch]
  const packetCount={beacon:5,archive:4}[branch]||0
  const failAfter=lateFailure?26:({apprentice:0,relief:10}[branch]??Infinity)
  const move=(a,i)=>assert.ok(H.act(game,a,i),branch+' '+a)
  while(game.phase!=='won'&&game.phase!=='lost'){
    assert.ok(H.valid(game))
    if(game.phase==='break'){
      const n=H.packetIndex(game)
      if(stopAtBreak===n)return game
      if(n<packetCount){
        move('pin',0);move('pin',1);move('submit')
      }
      if(branch==='crew'&&n===3)for(const id of [0,1,2,3])move('buy',id)
      move('next',plan??mixed[n])
    }else{
      const before=structuredClone(game)
      const input=H.order(game).indexOf(game.pos>=failAfter||game.pos===miss?1:0)
      move('answer',input);move('next')
      if(H.finale(game)){
        assert.equal(H.finale(game),branch)
        return {before,input,after:game}
      }
    }
  }
  throw Error('No checkpoint for '+branch)
}

async function test(browser,locale){
  const zh=locale==='zh-CN',lang=Number(zh)
  const p=await browser.newPage({viewport:{width:390,height:844},locale,isMobile:true,hasTouch:true,reducedMotion:'reduce'})
  p.setDefaultTimeout(8000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(local)
  const state=()=>p.evaluate(()=>s)
  const modal=p.locator('dialog[open]')
  const text=selector=>p.locator(selector).first().innerText()
  const button=a=>p.locator('dialog[open] [data-a="'+a+'"],body:not(:has(dialog[open])) #app [data-a="'+a+'"]').first()
  async function tap(a){
    await button(a).tap()
    await p.evaluate(()=>navigator.locks?.request('claim-harbor-save',()=>{}))
    if(a.startsWith('next')||a==='begin')await p.waitForTimeout(335)
    assert.deepEqual(errors,[])
  }
  async function load(saved){
    assert.ok(H.valid(saved))
    await p.evaluate(input=>{
      localStorage.setItem('harbor-story',JSON.stringify(input))
      localStorage.setItem('harbor-mode','"story"')
    },saved)
    await p.reload()
    assert.ok(H.valid(await state()))
    assert.deepEqual(errors,[])
  }
  const collection=()=>p.evaluate(()=>Object.keys(localStorage)
    .filter(k=>k.startsWith('harbor-ending-')&&JSON.parse(localStorage.getItem(k))===true)
    .map(k=>k.slice('harbor-ending-'.length)).sort())

  assert.equal(await text('.welcome h1'),zh?'末班船之前':'Before the last ferry')
  assert.match(await text('[data-a=begin]'),zh?/开始故事/:/Start story/)
  assert.match(await text('[data-a=endings]'),/0\/8/)
  await p.keyboard.press('a')
  assert.equal((await state()).history.length,0)
  await tap('language')
  assert.equal(await text('.welcome h1'),zh?'Before the last ferry':'末班船之前')
  await tap('language')
  await tap('help')
  assert.equal(await modal.locator('h2').innerText(),zh?'玩法说明':'How to play')
  await tap('close')
  await tap('endings')
  const locked=await modal.innerText()
  for(const title of Object.values(branches))assert.ok(!locked.includes(title[lang]))
  assert.equal(await modal.locator('.gallery .sealed').count(),8)
  const hints={}
  for(const key of Object.keys(branches)){
    const card=modal.locator('details[data-story="'+key+'"]')
    await card.locator('summary').tap()
    assert.equal(await card.locator('p').count(),1)
    assert.ok(await card.locator('p').isVisible())
    hints[key]=await card.locator('p').innerText()
    assert.match(hints[key],/[0-9]/)
    await card.locator('summary').tap()
  }
  assert.equal(new Set(Object.values(hints)).size,8)
  await tap('close')
  await tap('daily');await tap('switch')
  assert.equal((await state()).daily,true)
  await tap('settings')
  assert.equal(await modal.locator('[data-a=home]').count(),0)
  await tap('close');await tap('story');await tap('switch')
  assert.match(await text('[data-a=begin]'),zh?/开始故事/:/Start story/)
  await tap('begin')
  assert.equal((await state()).started,true)
  assert.equal(await p.locator('.answer').count(),3)
  assert.equal(await p.locator('[data-a=scan]:visible').count(),0)
  assert.equal(await p.locator('[data-a=upgrades]:visible').count(),0)
  await tap('hint')
  const first=await state()
  assert.ok(H.freeHint(first))
  await tap('settings')
  await tap('home')
  assert.match(await text('[data-a=begin]'),zh?/继续故事/:/Continue story/)
  await tap('begin')
  assert.deepEqual(await state(),first)
  assert.ok(await p.locator('.tip').isVisible())
  await p.reload()
  assert.deepEqual(await state(),first)

  // A pre-story-edition save restores the known choice only. The next
  // chapter must append the new decision and leave earlier entries unknown.
  const old=checkpoint('harbor',3)
  delete old.started;delete old.route
  await load(old)
  assert.deepEqual(H.path(await state()),[-1,-1,2])
  assert.equal(await p.locator('.summary.chapter .perk').count(),3)
  await tap('next:1')
  assert.deepEqual((await state()).route,[-1,-1,2,1])
  await p.reload()
  assert.deepEqual((await state()).route,[-1,-1,2,1])
  await tap('queue');await tap('journal')
  assert.ok(!(await modal.innerText()).includes('undefined'))
  assert.match(await modal.innerText(),zh?/旧存档/:/older save/)
  assert.equal(await modal.locator('.journal article strong').count(),2)
  await tap('close')

  // Replay all 21 priority choices. Compare saved state to a single legal
  // move, then check that the journal remembers both story and choice.
  const responses=new Set()
  for(const [day,callback] of callbacks.entries()){
    for(const plan of [0,1,2]){
      const missed=plan===1
      const run=checkpoint('harbor',day,missed?callback[0]:-1)
      await load(run)
      const line=callback[1+lang*2+Number(missed)]
      assert.ok((await text('.chapterCopy p')).startsWith(line))
      const actions=await p.locator('.chapter .perk b').allInnerTexts()
      assert.equal(new Set(actions).size,3)
      if(plan===2){
        await tap('journal')
        assert.equal(await modal.locator('.journal article').count(),day+1)
        assert.equal(await modal.locator('.journal article strong').count(),day)
        await tap('close')
      }
      await tap('next:'+plan)
      assert.ok(H.act(run,'next',plan))
      assert.deepEqual(await state(),run)
      await tap('queue');await tap('journal')
      const article=modal.locator('.journal article').nth(day)
      assert.ok((await article.locator('p').innerText()).startsWith(line))
      assert.equal((await article.locator('strong').innerText()).trim(),actions[plan])
      // Journal records the choice at once but must not pre-empt the next resident.
      assert.equal(await article.locator('small').count(),0)
      await tap('close')
      await tap('answer:'+H.order(run).indexOf(0))
      const followUp=(await text('.afterShift')).trim()
      assert.ok(followUp.length>9)
      responses.add(followUp)
      await tap('queue');await tap('journal')
      assert.equal(await article.locator('small').innerText(),followUp)
      await tap('close')
    }
  }
  assert.equal(responses.size,21)

  const unlocked=[]
  for(const [branch,title] of Object.entries(branches)){
    const {before,input,after}=checkpoint(branch)
    await load(before)
    assert.deepEqual(await state(),before)
    await tap('answer:'+input)
    assert.equal((await state()).phase,'result')
    assert.deepEqual(await collection(),unlocked)
    await tap('next')
    assert.deepEqual(await state(),after)
    assert.equal(await text('.summary.finale h1'),title[lang])
    assert.equal(await p.locator('.summary.finale').getAttribute('data-ending'),branch)
    assert.equal(await text('.summary.finale .reason'),hints[branch])
    const recap=await text('.summary.finale .chapterCopy p')
    const counts=H.storyStats(after).plans
    assert.deepEqual(await p.locator('.routeStats b').allInnerTexts(),counts.map(n=>'×'+n))
    unlocked.push(branch);unlocked.sort()
    assert.deepEqual(await collection(),unlocked)
    await p.reload()
    assert.equal(await text('.summary.finale h1'),title[lang])
    assert.deepEqual(await collection(),unlocked)
    await tap('endings')
    const gallery=await modal.innerText()
    for(const [key,name] of Object.entries(branches)){
      assert.equal(gallery.includes(name[lang]),unlocked.includes(key),key+' revealed at '+branch)
    }
    assert.equal(await modal.locator('.gallery .found').count(),unlocked.length)
    const found=modal.locator('.found[data-story="'+branch+'"]')
    await found.locator('summary').tap()
    const [epilogue,condition]=await found.locator('p').allInnerTexts()
    assert.ok(epilogue.length>15&&recap.includes(epilogue))
    assert.equal(condition,hints[branch])
    await tap('close')
    await tap('journal')
    assert.ok((await modal.innerText()).includes(epilogue))
    assert.equal(await modal.locator('.journal article strong').count(),after.route.length)
    await tap('close')
  }
  // Running out on the 32nd decision still settles the last bill, but
  // must not show the win banner or pre-announce a successful opening.
  const late=checkpoint('relief',-1,-1,true)
  await load(late.before)
  assert.equal(late.before.history.length,31)
  await tap('answer:'+late.input)
  assert.equal((await state()).trust,0)
  assert.ok(!(await text('.departing figcaption')).includes(zh?'你来摇':'you ring it'))
  await tap('next')
  assert.deepEqual(await state(),late.after)
  assert.equal(await p.locator('.summary.finale').getAttribute('data-ending'),'relief')
  assert.match(await text('.summary.finale .overline'),zh?/信任耗尽/:/Trust ran out/i)
  assert.match(await text('.summary.finale .chapterCopy p'),/\$320/)
  await p.reload()
  assert.deepEqual(await state(),late.after)
  assert.deepEqual(await collection(),unlocked)
  await load(checkpoint('beacon').after)
  await tap('settings');await tap('home')
  assert.match(await text('[data-a=begin]'),zh?/查看本局结局/:/View my ending/)
  assert.match(await text('[data-a=endings]'),/8\/8/)
  await tap('begin')
  await tap('reset');await tap('close')
  assert.equal(H.finale(await state()),'beacon')
  await tap('reset');await tap('confirm')
  await p.reload()
  assert.match(await text('[data-a=begin]'),zh?/开始故事/:/Start story/)
  assert.match(await text('[data-a=endings]'),/8\/8/)
  assert.deepEqual(await collection(),unlocked)
  await tap('begin')
  assert.deepEqual((await state()).route,[])
  assert.deepEqual((await state()).history,[])
  assert.deepEqual(errors,[])
  await p.close()
  console.log(locale,'opening, mode switch, legacy save, 21 choices, journal, eight endings, gallery and restart passed')
}

module.exports={checkpoint,branches}
if(require.main===module)(async()=>{
  const browser=await target.launch({executablePath,headless:true})
  try{
    console.log(target.name(),browser.version())
    await Promise.all(['en-US','zh-CN'].map(locale=>test(browser,locale)))
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

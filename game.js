'use strict'
const $=q=>document.querySelector(q), app=$('#app'),modal=$('#modal')
const memory=new Map()
function read(k){
 try{return JSON.parse(memory.get(k)??localStorage.getItem('harbor-'+k))}catch{return null}
}
function put(k,v){
 const value=JSON.stringify(v)
 try{localStorage.setItem('harbor-'+k,value);memory.delete(k);return true}
 catch{memory.set(k,value);return false}
}
// Compare the content as well as a per-run revision to detect legacy tabs
// and distinguish a deliberate restart with otherwise identical progress.
function diskVersion(k){
 try{return JSON.stringify([localStorage.getItem('harbor-'+k+'-revision'),localStorage.getItem('harbor-'+k)])}
 catch{return null}
}
const today=()=>Number(new Date().toISOString().slice(0,10).replaceAll('-',''))
let zh=read('language')==='zh'||(!read('language')&&navigator.language.toLowerCase().startsWith('zh'))
let sound=read('sound')===true, still=read('still')===true, soundFailed=false
let advanced=read('advanced')===true,quick=read('quick')===true
const datestring=n=>String(n).replace(/^(....)(..)(..)$/, '$1-$2-$3')
let mode=read('mode')==='daily'?'daily':'story'
const volatileVersions=new Map()
let lastValid,s,screen='',saved=true,timer,expected,clockTimer,recovered=false
function validFor(state,key){
 return H.valid(state)&&state.daily===(key==='daily')
}
function resume(key,allowExpired=false,report=false){
 const current=read(key)
 for(const candidate of [current,read(key+'-backup')]){
  if(validFor(candidate,key)&&(!candidate.daily||allowExpired||candidate.seed===today())){
   if(report)recovered=candidate!==current
   return candidate
  }
 }
 return key==='daily'?H.start(today(),true):H.start()
}
let browseTitle=false
const begun=()=>!!(s.started||s.history.length||s.owned.length||s.hinted||s.removed>=0)
const atHome=()=>!s.daily&&(browseTitle||!begun())
function restore(key,initial=false){
 browseTitle=false
 mode=key
 const disk=diskVersion(mode)
 expected=volatileVersions.has(mode)?volatileVersions.get(mode):disk
 recovered=false
 s=resume(mode,initial,true)
 Story.collect()
 lastValid=JSON.stringify(s)
 saved=disk!==null&&!memory.has(mode)
 if(!initial)saved=put('mode',mode)&&saved
}
function expired(){return s.daily&&s.seed!==today()}
function checkDay(){
 if(!expired())return false
 if(screen!=='rollover')panel('rollover')
 return true
}
function scheduleDay(){
 clearTimeout(clockTimer)
 checkDay()
 clockTimer=setTimeout(scheduleDay,86400000-Date.now()%86400000+50)
}
function bestWin(){
 const best=read(s.daily?'daily-best':'best')
 return best&&(!s.daily||s.seed===best.seed)&&Number.isSafeInteger(best.score)?best.score:null
}
function save(restart=false){
 if(checkDay())return false
 if(expected!==diskVersion(mode)){panel('sync');return false}
 const old=read(mode),meta=read(mode+'-revision')
 const fresh=restart||!validFor(old,mode)||old.seed!==s.seed
 const version=fresh||!meta||!Number.isSafeInteger(meta.revision)?
   {run:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),revision:1}:
   {run:meta.run,revision:meta.revision+1}
 const ok=put(mode,s)
 if(ok){
   put(mode+'-revision',version)
   const previous=JSON.parse(lastValid)
   if(restart||previous.seed!==s.seed)put(mode+'-backup',s)
   else if(lastValid!==JSON.stringify(s))put(mode+'-backup',previous)
   lastValid=JSON.stringify(s)
   volatileVersions.delete(mode)
   expected=diskVersion(mode)
   recovered=false
 }else volatileVersions.set(mode,expected)
 saved=put('mode',mode)&&ok
 Story.collect()
 if(s.phase==='won'&&(bestWin()??-1)<s.score)put(s.daily?'daily-best':'best',{score:s.score,seed:s.seed})
 return true
}
const t=(a,b)=>zh?b:a, L=pair=>pair[Number(zh)]
const names=[['Mia Chen','陈米娅'],['Leo Hart','里奥'],['Zoe Brooks','佐伊'],['Wei Lin','林伟'],['Dev Rao','德夫'],['June Bell','琼'],['Lily Reed','莉莉'],['Kai Zhou','周凯'],['Theo Vale','西奥'],['Noor Ali','努尔'],['Anna Liu','刘安娜'],['Sam Cole','山姆']]
const shifts=[['First arrivals','初到港湾'],['The fine print','条款细节'],['Dates matter','日期之谜'],['Second opinions','复核会诊'],['Split bills','多方分摊'],['Hidden patterns','追踪疑点'],['Appeal hearing','申诉复审'],['Storm tide','风暴来袭']]
const category={pay:['Payment','金额核算'],terms:['Coverage','保障条款'],review:['Evidence','证据核查'],integrity:['Integrity','异常核查']}
const cats=Object.keys(category)
const day=()=>Math.floor(s.pos/4)+1
const shift=(d=day())=>s.daily?t('Daily challenge','每日挑战'):L(shifts[d-1])
const serial=i=>String(i+1).padStart(3,'0')
const amt=n=>'$'+n.toLocaleString('en-US')
const fmt=n=>n>0?'+'+n:String(n)
const face=(i,size)=>`<span class="face" aria-hidden="true" style="--d:${size}px;background-position:${(i%4)*100/3}% ${Math.floor(i/4)*50}%"></span>`
const attrs=(a,label='')=>`data-a="${a}" ${label?'aria-label="'+label+'" title="'+label+'"':''}`
const tool=(a,l,b,cls='')=>`<button class="tool ${cls}" ${attrs(a,l)}>${b}</button>`
const btn=(a,html,cls='primary',disable=false,name='')=>`<button class="${cls}" ${attrs(a,name)} ${disable?'disabled':''}>${html}</button>`
const badge=(i,text)=>{
 const unit=i==='heart'?trustName():i==='coin'?coinsName():scoreName()
 return `<span class="badge" role="img" aria-label="${unit} ${text}" title="${unit} ${text}">${item(i,21)}${text}</span>`
}
const label=(i,txt)=>`<span class="lab">${icon(i,17)}${txt}</span>`
const trustName=()=>t('Trust','信任')
const coinsName=()=>t('Coins','金币')
const scoreName=()=>t('Score','得分')
const dayName=(d=day())=>t('Day '+d,'第 '+d+' 天')
const done=()=>s.phase==='won'||s.phase==='lost'
function header(){
 const lang=t('简中','EN'),trust=trustName()
 return `<header>
 <div class="brand">${item('logo',51)}<strong>${t('Claim','理赔')} <em>${t('Harbor','港湾')}</em></strong></div>
 <div class="stats">
  <button class="meter" ${attrs('stats',trust+' '+s.trust+'/100')}>${item('heart',34)}<span><small>${trust}</small><b class="gauge"><i style="width:${s.trust}%"></i></b></span>${s.trust}</button>
  ${Desk.low()?'':`<button ${attrs('upgrades',coinsName()+' '+s.coins)}>${item('coin',34)}${s.coins}</button>
  <button ${attrs('stats',t('Streak','连对')+' '+s.streak)}>${item('fire',34)}${s.streak}</button>
  <button ${attrs('stats',scoreName()+' '+s.score)}>${item('star',34)}${s.score}</button>`}
 </div>
 <div class="utility">
 ${tool('language',t('简体中文','English'),lang,'lang')}
 ${tool('sound',sound?t('Mute sound','关闭音效'):t('Enable sound','开启音效'),icon(sound?'sound':'mute',22),'audio')}
 ${tool('help',t('How to play','玩法说明'),icon('help',24))}
 ${tool('settings',t('Settings','设置'),icon('settings',23))}
 </div></header>`
}
function dock(){
 if(Desk.low()&&!s.history.length)return ''
 const ups=H.upgrades.some((u,i)=>Desk.canSee(i)&&H.canBuy(s,i))
 return `<nav aria-label="${t('Game menu','游戏菜单')}">${[
  ['desk',t('Claims','理赔台'),s.daily?'story':'queue'],['upgrades',t('Upgrades','升级'),'upgrades'],
  ['book',t('Casebook','卷宗'),'book'],['trophy',t('Badges','勋章'),'badges'],
  ['daily',t('Daily','每日挑战'),'daily']
 ].filter(([name])=>!Desk.low()||name==='desk'||(name==='book'&&s.history.length)).map(([name,title,a])=>`<button class="${(s.daily?'daily':'desk')===name?'active':''}" ${attrs(a)}>${item(name,39)}<span>${title}</span>${name==='upgrades'&&ups?'<i></i>':''}</button>`).join('')}</nav>`
}
function daybar(){
 return `<button class="daybar" ${attrs('queue')}><span>${item('daily',26)}${dayName()}<small> / ${s.deck.length/4}</small></span><strong>${shift()}</strong>${icon('right',17)}</button>`
}
function fileTop(c){
 return `<div class="tabrow"><div class="tab">${icon('folder',18)} ${t('CLAIM','案件')} #${serial(s.deck[s.pos])}</div>
 <div class="track" aria-label="${t('Case','本班案件')} ${s.pos%4+1}/4">${[0,1,2,3].map(i=>{
 const x=s.history[s.pos-s.pos%4+i]
 return `<i class="${x?x.correct?'correct':'error':i===s.pos%4?'here':''}"></i>`
 }).join('')}<b>${s.pos%4+1} / 4</b></div></div>
 <div class="folio"><article class="paper">
 <section class="person">${face(c.avatar,80)}
 <div class="identity"><h1 tabindex="-1">${L(names[c.avatar])}</h1><p>${L(c.title)}</p></div>
 <span class="tag ${c.cat}">${icon(({pay:'cash',terms:'shield',review:'report',integrity:'tech'})[c.cat],17)}${L(category[c.cat])}</span>
 </section>`
}
function info(c){
 return `<div class="facts">${label('doc',t('Claim details','申请材料'))}<p>${L(c.facts)}</p></div>
 <div class="rule">${label('shield',t('Policy terms','保单条款'))}<p>${L(c.rule)}</p></div>`
}
function options(c){
 return ` ${Desk.heading()}${Desk.tools()}
 <div class="call"><h2>${s.daily?t('Your decision','你的决定'):t('Stamp a decision','选择盖章')}</h2><div>
 ${btn('hint',item('hint',22)+'<span class="hintText">'+t('Hint','提示')+'<small>'+(H.freeHint(s)?t('Free','免费'):t('−30 pts','−30 分'))+'</small></span>','aid',s.hinted)}
 ${!s.daily&&!advanced&&s.pos<2?'':btn('scan',item('scan',22)+t('Scan','扫描')+' <b>'+(H.freeScan(s)?'∞':s.focus)+'</b>','aid',s.removed>=0||(!H.freeScan(s)&&!s.focus))}
 </div></div>
 ${s.hinted||s.removed>=0?`<div class="tip" tabindex="-1">
   ${s.hinted?L(c.hint)+'<small>'+(H.freeHint(s)?t('Full points','不扣分'):t('−30 possible points','可得分数减 30'))+'</small>':''}
   ${s.removed>=0?'<small>'+t('Scan ruled out ','扫描已排除选项 ')+'ABC'[s.removed]+'</small>':''}
 </div>`:''}
 <div class="options">${H.order(s).map((j,i)=>btn('answer:'+i,`<b>${'ABC'[i]}</b><span>${L(c.choices[j])}</span>${icon('right',19)}`,'answer',i===s.removed)).join('')}</div>`
}
function outcome(c){
 const x=s.history.at(-1),good=x.correct
 const status=c.disposition==='pending'?t('Pending','待处理'):c.disposition==='declined'?t('Declined','拒赔'):t('Paid now','本次赔付')
 const next=!s.trust||s.pos===s.deck.length-1?(s.daily?t('View results','查看结果'):t('View ending','查看结局')):s.pos%4===3?t('End shift','完成本班'):t('Next claim','下一案')
 return `<div class="outcome ${good?'good':'oops'}">
 <div class="stamp">${icon(good?'check':'reset',25)}${s.daily?'':good?t('Verified','已核准'):t('Corrected','已纠正')}</div>
 <h2>${good?t('Great call!','判断正确！'):t('Review corrected it','复核已纠正')}</h2>
 ${!good?`<p>${t('Your choice','你的选择')} · ${L(c.choices[x.choice])}</p>`:''}
 <strong>${L(c.choices[0])}</strong>
 <p>${L(c.why)}</p>
 <div class="rewards">${badge('heart',fmt(x.trust))}${badge('coin',fmt(x.coins))}${badge('star',fmt(x.points))}</div>
 </div>
 <div class="recap">
 <span>${status} <b>${amt(c.paid)}</b></span>
 ${btn('record:'+s.pos,icon('book',18)+t('Review file','查看案件'),'simple')}
 ${btn('next',next+icon('arrow'))}</div>${Story.followUp()}`
}
function breakCard(){
 if(!s.daily)return Story.interlude()
 const hit=H.correctToday(s)
 return `<section class="summary paper">
 ${item(hit===4?'trophy':'star',65)}
 <h1>${dayName()} · ${t('Shift complete','本班完成')}</h1>
 <p>${t('Correct decisions','正确判断')} <b>${hit}/4</b> ${s.bonus?badge('coin','+'+s.bonus):''} ${s.healed?badge('heart','+'+s.healed):''}</p>
 ${s.daily?'':btn('extra',item('desk',29)+t('Evidence puzzle','证据拼图')+(s.packets[H.packetIndex(s)]?icon('check'):badge('coin','+8')),'bonuslink')}
 ${btn('upgrades',item('upgrades',27)+t('Upgrade your team','升级团队')+badge('coin',s.coins),'buylink')}
 <h2>${t('Next','下一班')} · ${shift(day()+1)}</h2>
 <p>${t('Choose one perk to begin the next shift.','选择一项加成，开始下一班。')}</p>
 ${[['heart',t('Community outreach','社区服务'),t('Restore 6 trust now, up to 100.','立即恢复 6 点信任，最高 100。')],
 ['coin',t('Quality challenge','质量挑战'),t('Earn 15 coins for at least 3 correct calls.','下一班判对至少 3 件，奖励 15 金币。')],
 ['scan',t('Second opinion','双人复核'),t('One extra scan for the next shift.','下一班额外获得一次扫描。')]].map(([i,n,d],k)=>btn('next:'+k,item(i,34)+'<span><b>'+n+'</b><small>'+d+'</small></span>'+icon('right'),'perk')).join('')}
 </section>`
}
function summary(){
 if(!s.daily)return Story.summary()
 const win=s.phase==='won'
 return `<section class="summary paper">${item(win?'trophy':'heart',75)}
 <h1>${win?t('Harbor secured!','守护港湾！'):t('Trust ran out','信任已耗尽')}</h1>
 <p>${win?t('You kept the claims desk open through every shift.','你顺利完成了所有班次。'):t('The review team took over. Every case was checked before payment.','复核团队已接手。每宗案件均先复核后赔付。')}</p>
 ${metrics()}
 <p>${t('Best winning score','最佳通关成绩')} · ${bestWin()??'—'}</p>
 ${btn('book',icon('book')+t('Review decisions','回顾决定'),'secondary')}
 ${btn('reset',icon('reset')+t('Play again','再来一局'))}
 </section>`
}
function render(move=false){
 clearTimeout(timer);$('#notice').textContent=''
 document.documentElement.lang=zh?'zh-CN':'en'
 document.body.classList.toggle('still',still)
 const c=H.current(s)
 const home=atHome(),chapter=!s.daily&&(done()||s.phase==='break')
 document.body.classList.toggle('atHome',home)
 document.body.classList.toggle('storyRun',!s.daily&&!home&&!chapter)
 document.body.classList.toggle('introduce',Desk.low()&&!home)
 document.body.classList.toggle('storyReview',!s.daily&&s.phase==='result')
 document.body.dataset.day=s.daily||home?'0':String(day())
 document.body.classList.toggle('chapterView',chapter&&!home)
 const view=home?'':done()?summary():s.phase==='break'?breakCard():fileTop(c)+(s.phase==='play'?info(c)+options(c):outcome(c))+'</article></div>'
 const file=`<div class="stage ${move?'arrive':''}">${chapter?'':daybar()}${view}</div>`
 app.innerHTML=home?Story.cover(begun()):header()+`<main>${chapter?file:Desk.wrap(file)}</main>`+dock()
 if(!saved)app.insertAdjacentHTML('beforeend',`<aside role="alert">${t('Storage off · Progress lasts only in this tab','储存不可用 · 进度仅在此页保留')}</aside>`)
 else if(recovered)app.insertAdjacentHTML('beforeend',`<aside role="status">${t('Restored the previous checkpoint. Check your last decision.','已恢复上一个存档，请核对最后一次决定。')}</aside>`)
 if(move){window.scrollTo(0,0);const h=$('h1');h.tabIndex=-1;h.focus({preventScroll:true})}
}
function metrics(){
 return `<div class="metrics">${[[t('Correct','判对'),s.right+' / '+s.history.length],[t('Paid after review','复核后赔付'),amt(s.paid)],
 [t('Best streak','最高连对'),s.best],[scoreName(),s.score],[trustName(),s.trust+'/100'],[t('Coins spent','已用金币'),s.used]]
 .map(([l,v])=>`<div>${l}<b>${v}</b></div>`).join('')}</div>`
}
const txt=(en,cn)=>`<p>${t(en,cn)}</p>`
const subtitle=(en,cn)=>`<h3>${t(en,cn)}</h3>`
function badges(){
 const list=[
 ['desk','First file','初次核赔',s.right,1,'correct calls','正确判案'],
 ['fire','On a roll','势如破竹',s.best,6,'in a row','次连对'],
 ['star','Sharp eye','明察秋毫',s.history.filter(x=>x.correct&&!x.scan&&!x.hint).length,8,'unassisted calls','独立判对'],
 ['upgrades','Crew builder','组建团队',s.owned.length,H.crewTarget(s),'upgrades','项升级'],
 ['scan','Pattern seeker','追踪线索',s.history.filter(x=>x.correct&&CASES[x.id].cat==='integrity').length,s.daily?2:6,'integrity calls','异常案件判对'],
 ['heart','Trusted voice','深得信赖',s.trust,s.daily?50:95,'trust','信任'],
 ['trophy','Keeper of the bay','港湾守护者',Number(s.phase==='won'),1,'completed run','次通关']
 ]
 return list.map(([ic,en,cn,val,need,a,b])=>`<div class="row ${val>=need?'earned':'locked'}">${item(ic,37)}<span><b>${t(en,cn)}</b><small>${Math.min(val,need)} / ${need} ${t(a,b)}</small></span>${icon(val>=need?'check':'lock',21)}</div>`).join('')
}
function shop(){
 const locked=done()||s.phase==='result'
 return `<div class="balance">${badge('coin',s.coins)} ${done()?t('Run complete. This team’s purchases are final.','本局已结束，无法再购买升级。'):locked?t('Resume play to buy upgrades.','请在核赔或换班时购买。'):t('Upgrades last for this run.','升级在本局内持续生效。')}</div>`+
 H.upgrades.map((u,i)=>{
  if(!Desk.canSee(i))return ''
  const have=H.owns(s,i),need=u.need>=0&&!H.owns(s,u.need)
  const unavailable=H.futureOnly(s,i)
  const reason=have?t('Owned','已有'):
   unavailable?(s.daily&&i===9?t('Story only · activates next shift','仅故事模式 · 下一班生效'):t('No eligible cases left','剩余案件无法触发')):
   need?t('Requires ','需先购买')+L(H.upgrades[u.need].name):
   done()?t('Run complete','本局结束'):locked?t('Continue to buy','继续后可购买'):
   s.coins<u.cost?t('Need '+(u.cost-s.coins)+' more coins','还需 '+(u.cost-s.coins)+' 金币'):''
  const name=t('Buy ','购买')+L(u.name)+' · '+u.cost+t(' coins',' 金币')+(reason?' · '+reason:'')
  const status=have?icon('check')+t('Owned','已有'):item('coin',20)+u.cost
  return `<div class="row ${have?'earned':''}" tabindex="-1"><div class="ric">${icon(u.icon,25)}</div><span><b>${L(u.name)}</b><small>${L(u.desc)}</small>
    ${!have&&(need||unavailable||!locked&&s.coins<u.cost)?`<small class="needs">${icon('lock',13)} ${reason}</small>`:''}</span>
    ${btn('buy:'+i,status,'buy',!H.canBuy(s,i),name)}</div>`
 }).join('')
}
const verdict=x=>x.correct?t('Correct','判断正确'):t('Corrected','复核已纠正')
function queue(){
 const start=s.pos-s.pos%4
 return (s.daily?'':Story.journalLink())+subtitle(dayName()+' · '+shift(),dayName()+' · '+shift())+
 s.deck.slice(start,start+4).map((id,j)=>{
  const c=CASES[id],i=start+j,x=s.history[i]
  return btn('record:'+i,face(c.avatar,43)+'<span><b>'+L(names[c.avatar])+'</b><small>'+L(c.title)+(x?' · '+verdict(x):'')+'</small></span>'+
  (x?icon(x.correct?'check':'reset'):i===s.pos?t('Now','当前'):icon('lock')),'row',!x)
 }).join('')+txt('Cases arrive in order. Select a reviewed file to see the evidence again.','案件依次到达。点选已复核的案件可重读证据。')+
 (s.plan>=0?subtitle('Shift perk · '+['Community outreach','Quality challenge','Second opinion'][s.plan],'本班加成 · '+['社区服务','质量挑战','双人复核'][s.plan]):'')+
 btn('close',t('Back to desk','回到理赔台'),'primary')
}
function book(){
 if(!s.history.length)return txt('Your completed files will appear here. Review any decision to learn from the evidence.','已处理案件会保存在这里，方便回顾证据与决定。')+btn('close',t('Review the first claim','处理第一案'))
 return metrics()+s.history.map((x,i)=>{
  const c=CASES[x.id]
  return btn('record:'+i,face(c.avatar,41)+'<span><b>#'+serial(x.id)+' · '+L(c.title)+'</b><small>'+verdict(x)+' · '+L(c.choices[0])+'</small></span>'+icon(x.correct?'check':'reset')+icon('right',16),'row '+(x.correct?'earned':'revised'))
 }).reverse().join('')
}
function record(i){
 const h=s.history[i],c=CASES[h.id]
 return '<div class="row">'+face(c.avatar,50)+'<span><b>'+L(names[c.avatar])+'</b><small>'+L(c.title)+'</small></span></div>'+info(c)+
 subtitle('Your decision','你的决定')+'<p>'+L(c.choices[h.choice])+'</p>'+
 subtitle('After review · '+L(c.choices[0]),'复核结果 · '+L(c.choices[0]))+
 '<p>'+L(c.why)+'</p>'+Desk.reelLink(i)+btn('book',t('All files','全部卷宗'),'secondary')
}
function help(){
 return Desk.help()+subtitle('Keep the harbor covered','守护港湾')+txt('Match the evidence to the policy. Choose one decision per case. Complete all shifts with trust above zero to win. There is no timer.','比对材料与条款，每案选择一个决定。完成所有班次且信任大于零即可通关，全程不限时。')+
 txt('A correct call earns 3 trust and 10 coins. Outside the opening story shift, a mistake costs 17 trust, resets your streak and earns 2 training coins. Independent review corrects every error before payment. You never earn more by denying claims.','判对可获 3 信任和 10 金币。故事首班以外，判错扣 17 信任、连对清零，获得 2 枚学习金币。独立复核会在赔付前纠正错误。拒赔不会带来额外收益。')+
 subtitle('Solve a tricky file','遇到疑难案件')+txt('Hints are free on the first story shift. After that, each hint costs 30 possible points unless an upgrade covers it. Scan removes one wrong answer, normally once per shift. Unused scans expire. Open Upgrades for specialist support.','故事首班提示免费。其后如无相应升级，每次提示会使本案可得分数减少 30 分。扫描可排除一项错误选项，通常每班一次，用不完不会累积。升级可获得专项支持。')+
 txt('Start at 100 points per correct decision. Each consecutive win adds 10 more, up to 150. A streak of 3 or more earns 3 extra coins per hit. A perfect shift earns 10 coins.','每次判对得 100 分，连对每次再多 10 分，最高 150 分。连续判对 3 案起，每次额外获得 3 金币。全班无误另奖 10 金币。')+
 subtitle('Your story','你的故事')+txt('Choose a priority after each shift. The heart means outreach, the coin means quality and the scan means teamwork. Your choices, accuracy, trust, puzzles and upgrades shape eight endings. Open Claims for your journal or Badges for ending clues.','每次换班选择工作重点。爱心代表社区服务，金币代表质量挑战，扫描代表双人复核。选择、准确率、信任、拼图及升级共同决定八种结局。点击理赔台查看故事，点击勋章查看结局线索。')+
 subtitle('Controls','操作')+txt('Tap a decision or use A, B and C. Press Enter to continue after review. Escape closes a panel. Progress saves on this device.','点按选项或用 A、B、C 键选择。复核后按回车键继续。按 Esc 关闭弹窗。进度自动保存在本机。')+
 txt('Fictional scenarios, policies, codes and amounts for play only. No insurance, medical, financial or legal advice.','案件、保单、编码及金额均为虚构，仅供娱乐，不构成保险、医疗、财务或法律建议。')
}
function extra(){
 if(typeof EXTRAS==='undefined'||!EXTRAS[H.packetIndex(s)])return txt('The puzzle could not load. Retry to reload the desk, or close this window to continue without the bonus.','证据拼图未能载入。可重试刷新理赔台，或关闭窗口跳过本次奖励。')+
  btn('retry',t('Retry','重试'))+btn('close',t('Back to shift','返回换班页'),'secondary')
 const idx=H.packetIndex(s),p=EXTRAS[idx],result=s.packets[idx]
 const cards=H.papers(s).map(id=>{
   const on=s.pins.includes(id),mark=result?id<2?'check':'close':on?'check':'pin'
   return `<button ${attrs('pin:'+id)} aria-pressed="${on}" class="evidence ${result?id<2?'ok':'skip':on?'picked':''}" ${result||!on&&s.pins.length===2?'disabled':''}>
   ${icon(mark,20)} ${L(p.docs[id])}
   ${result?'<small>'+(on?t('Selected','已选'):t('Unselected','未选'))+' · '+(id<2?t('Required','必需'):t('Not needed','无需'))+'</small>':''}</button>`
 }).join('')
 return `<h3>${L(p.title)}</h3><p>${L(p.prompt)}</p>
 <b>${result?t('Your documents','已选材料'):t('Select two documents','选择两份文件')} · ${s.pins.length}/2</b>
 <div class="grid">${cards}</div>`+
 (result?`<h3 tabindex="-1">${result.correct?t('File complete!','材料齐全！')+badge('coin','+8'):t('Review the two required documents','查看两份必需文件')}</h3>
 <p>${L(p.why)}</p>`+btn('close',t('Back to shift','返回换班页')):
 txt('One attempt. Earn 8 coins for the right pair. No trust penalty.','仅限一次，选对两份文件可得 8 金币，选错不扣信任。')+
 btn('submit',t('Send for review','提交复核'),'primary',s.pins.length!==2))
}
function content(a,i){
 switch(a){
  case 'sync': {
   const latest=resume(mode)
   return [t('This run changed in another tab','另一标签页已更新本局'),
    txt('Your last action was paused to protect the newer save. Load it to continue.',
        '为保护较新的存档，本次操作未生效。请载入最新进度继续。')+
    subtitle('Saved · '+latest.history.length+' reviewed · '+latest.score+' points',
             '最新进度 · 已复核 '+latest.history.length+' 件 · '+latest.score+' 分')+
    btn('sync',t('Load latest save','载入最新存档'))]
  }
  case 'rollover':return [t('A new Daily is ready','每日挑战已更新'),
    txt(datestring(s.seed)+' UTC has ended. You reviewed '+s.history.length+' of 8 claims and scored '+s.score+' points. Your Story is safe.',
        datestring(s.seed)+' UTC 的挑战已结束。你已复核 '+s.history.length+'/8 件，获得 '+s.score+' 分。故事进度不受影响。')+
    btn('rollover',t('Play today’s challenge','进入今日挑战'))+
    btn('toStory',t('Return to Story','返回故事模式'),'secondary')]
  case 'reel':return Desk.reel(i)
  case 'inspect':return [t('Check the originals','核对原始材料'),Desk.papers()]
  case 'extra':return [t('Evidence puzzle','证据拼图'),extra()]
  case 'upgrades':return [t('Team upgrades','团队升级'),shop()]
  case 'queue':return [t('Shift queue','本班案件'),queue()]
  case 'record':return [t('Case file','理赔卷宗')+' #'+serial(s.history[i].id),record(i)]
  case 'book':return [t('Casebook','理赔卷宗'),book()]
  case 'journal':return [Story.journalLabel(),Story.journal()]
  case 'endings':return [Story.statsLabel(),Story.endings()]
  case 'badges':return [t('Badges','勋章'),Story.collectionLink()+txt('Progress in this run','本局进度')+badges()]
  case 'stats':return [t('Desk report','核赔报告'),metrics()+cats.map(k=>{
   const list=s.history.filter(x=>CASES[x.id].cat===k)
   return `<div class="row"><span>${L(category[k])}</span>${list.filter(x=>x.correct).length} / ${list.length} ${t('correct','判对')}</div>`
  }).join('')+txt('Only review-approved payments count toward the total. Coins are a separate team budget.','赔款总额仅统计复核后实际赔付的金额。金币属于独立的团队预算。')]
  case 'help':return [t('How to play','玩法说明'),help()]
  case 'settings':return [t('Settings','设置'),[
   ['language',t('Language','语言'),t('简体中文','English')],['sound',t('Sound effects','音效'),sound?t('On','开启'):t('Off','关闭')],
   ['still',t('Reduce motion','减少动态效果'),still?t('On','开启'):t('Use device setting','跟随系统')],
   ['help',t('How to play','玩法说明'),icon('right')]
  ].map(([a,b,c])=>btn(a,'<span>'+b+'</span><b>'+c+'</b>','row')).join('')+
  Desk.setup()+
  (soundFailed?txt('Sound unavailable. Enable it again to retry.','音效无法载入，可再次开启重试。'):'')+
  txt(saved?'Saved locally in this browser.':'Local storage unavailable.',saved?'已自动保存在本机浏览器。':'本机储存不可用。')+
  (!s.daily&&!atHome()?btn('home',icon('home')+t('Return to title','回到标题画面'),'secondary'):'')+
  (s.daily||begun()?btn('reset',icon('reset')+t('Restart this run','重新开始本局'),'danger'):'')+
  txt('All members and policies are fictional. This is a game, not professional advice.','会员及条款均为虚构。仅供游戏娱乐，不构成专业意见。')]
  case 'reset':return [t('Restart this run?','重新开始本局？'),txt('This erases your current run and its upgrades. Your other mode, best score and endings are kept.','将清除本局进度和升级。保留另一模式、最高分及已解锁结局。')+btn('confirm',t('Restart','重新开始'),'danger')+btn('close',t('Cancel','取消'),'secondary')]
  case 'daily':
  case 'story': {
   const d=a==='daily',other=resume(a),same=mode===a&&other.seed===s.seed
   return [d?t('Daily challenge','每日挑战'):t('Story mode','故事模式'),
   `<div class="center">${item(d?'daily':'desk',65)}<h3>${d?datestring(other.seed)+' UTC':t('Eight days in the harbor','港湾八日')}</h3></div>`+
   (d?txt('Eight archive files in two shifts. The files can arrive out of story order. Review each on its own. Start with 32 trust and 35 coins. Everyone gets the same set until midnight UTC.','从档案库抽取八宗案件，分两班独立复核。顺序可能与故事时间线不同。初始 32 信任、35 金币。所有人题目相同，上海时间每天上午 8 点更新。'):txt('Follow 32 linked cases across eight shifts. Protect trust and build your team.','八个班次，32 宗彼此关联的案件。守护信任，壮大团队。'))+
   txt('Each mode saves separately.','两种模式独立存档。')+
   subtitle('Completed · '+other.history.length+' / '+other.deck.length,'已处理 · '+other.history.length+' / '+other.deck.length)+
   btn(same?'close':'switch',same?t('Back to desk','返回理赔台'):other.history.length?t('Resume','继续'):t('Start','开始'))+
   (same?btn('reset',t('Restart','重新开始'),'secondary'):'')]
  }
 }
}
// Renders replace both the dialog controls and their openers. Several buttons
// share an action, so preserve the occurrence as well as the action name.
let openerKey=null
function rememberOpener(button){
 const selector='[data-a="'+button.dataset.a+'"]'
 openerKey={selector,index:[...app.querySelectorAll(selector)].indexOf(button)}
}
function required(){return screen==='sync'||screen==='rollover'}
function panel(a,i,keep=false){
 const focused=keep&&modal.contains(document.activeElement)?document.activeElement.dataset.a:null
 const scroll=keep?modal.scrollTop:0
 const [title,body]=content(a,i)
 screen=a
 modal.innerHTML=`<div class="mtop"><h2 id="modalName">${title}</h2>${required()?'':tool('close',t('Close','关闭'),icon('close'))}</div><div class="mbody">${body}</div>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=scroll
 let target=focused&&modal.querySelector('[data-a="'+focused+'"]')
 if(target?.disabled)target=target.closest('.row')
 if(focused==='verify')target=modal.querySelector('#receiptResult')
 if(focused==='submit')target=modal.querySelector('h3[tabindex]')
 if(!target)target=modal.querySelector('button:not(:disabled)')
 target.focus({preventScroll:true})
 if(focused)target.scrollIntoView({block:'nearest'})
}
function close(force=false){
 if(required()&&!force)return
 screen='';modal.close()
 if(openerKey){
  app.querySelectorAll(openerKey.selector)[openerKey.index]?.focus({preventScroll:true})
  openerKey=null
 }
}
function announceReview(){
 announce(verdict(s.history.at(-1))+' · '+L(H.current(s).choices[0]))
}
function announce(msg){
 clearTimeout(timer);$('#notice').textContent=msg
 timer=setTimeout(()=>$('#notice').textContent='',2400)
}
function play(){
 const a=$('#chime')
 if(!sound)return
 if(a.error)a.load()
 a.currentTime=0
 a.play().catch(error=>{
  if(!sound||error.name==='AbortError')return
  sound=false;soundFailed=true;put('sound',false)
  const button=$('header [data-a=sound],.homeTools [data-a=sound]')
  if(button){
   button.innerHTML=icon('mute',22)
   button.title=t('Sound unavailable · Retry','音效不可用 · 重试')
   button.setAttribute('aria-label',button.title)
  }
  if(screen==='settings')panel('settings',undefined,true)
  else {
   const note=document.createElement('aside')
   note.setAttribute('role','alert')
   note.textContent=t('Sound unavailable · Tap sound to retry','音效不可用 · 点按音效重试')
   app.append(note);setTimeout(()=>note.remove(),4500)
  }
 })
}
function celebrate(){
 if(still||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 for(let j=0;j<20;j++){
  const el=document.createElement('i')
  el.style.cssText='--x:'+(Math.random()*490-245)+'px;--y:'+(-80-Math.random()*210)+'px;--r:'+(Math.random()*500-250)+'deg;background:'+['#ffb92c','#2bdac3','#ff8275','#47bcff','#fac5fd'][j%5]
  $('#fx').append(el);el.onanimationend=()=>el.remove()
 }
}
// Web Locks serializes competing writes across tabs on secure origins.
// The revision comparison also protects older browsers from stale actions.
const mutations=new Set(['mark','verify','begin','hint','scan','buy','answer','next','confirm','pin','submit'])
function dispatch(action){
 const verb=action.split(':')[0]
 if(!mutations.has(verb)&&!['sync','switch','toStory','rollover'].includes(verb))return run(action)
 const origin=s,view=screen,previous=expected
 const apply=()=>{
   if(s===origin&&screen===view&&expected===previous)run(action)
 }
 if(!navigator.locks||expected===null)return apply()
 navigator.locks.request('claim-harbor-save',apply).catch(err=>{
   if(err.name==='SecurityError'||err.name==='NotSupportedError')apply()
   else throw err
 })
}
function run(action){
 const [a,n]=action.split(':'),i=n===undefined?undefined:Number(n)
 if(!s)return
 if(a==='retry'){location.reload();return}
 if(screen==='rollover'&&(a==='rollover'||a==='toStory')){
  close(true);restore(a==='rollover'?'daily':'story')
  if(s.daily&&read('daily')?.seed!==s.seed&&!save(true))return
  render(true);return
 }
 if(checkDay())return
 if(screen==='sync'&&a==='sync'){
  memory.delete(mode);memory.delete(mode+'-revision');volatileVersions.delete(mode)
  close(true);restore(mode);render(true);return
 }
 if(required())return
 if(mutations.has(a)&&expected!==diskVersion(mode)){panel('sync');return}
 if(a==='home'&&!s.daily){close();browseTitle=true;render(true);return}
 if(a==='begin'&&atHome()){
   browseTitle=false
   if(!begun()){s.started=true;if(!save())return}
   render(true);return
 }
 const focused=document.activeElement?.dataset.a
 if(a==='close'){close();return}
 if(a==='jump'){
   const el=document.querySelector('.casework .stage')
   if(el){el.querySelector('h1')?.focus({preventScroll:true});el.scrollIntoView({block:'start'})}
   return
 }
 if(a==='advanced'||a==='quick'){
   if(a==='advanced'){advanced=!advanced;put(a,advanced)}
   else {quick=!quick;put(a,quick)}
   render();if(screen)panel(screen,i,true);return
 }
 if(a==='mark'||a==='verify'){
   if(screen!=='inspect'||!Desk.hasPapers()||!H.act(s,a,i)||!save())return
   render();panel('inspect',undefined,true)
   if(a==='verify'&&s.checks[s.pos].correct)play()
   return
 }
 if(a==='buy'&&!Desk.canSee(i))return
 if(a==='scan'&&!advanced&&!s.daily&&s.pos<2)return
 if(a==='pin'||a==='submit'){
   if(H.act(s,a,i)){
     if(!save())return
     render();panel('extra',undefined,true)
     if(a==='pin')modal.querySelector('[data-a="pin:'+i+'"]').focus({preventScroll:true})
     else if(s.packets[H.packetIndex(s)].correct)play()
   }
   return
 }
 if(a==='language'||a==='sound'||a==='still'){
  if(a==='language'){zh=!zh;put('language',zh?'zh':'en')}
  if(a==='sound'){soundFailed=false;sound=!sound;put('sound',sound);play();if(!sound)$('#chime').pause()}
  if(a==='still'){still=!still;put('still',still)}
  render()
  if(a==='language'&&s.phase==='result'&&!atHome())announceReview()
  if(screen)panel(screen,i,true)
  else document.querySelector('[data-a="'+focused+'"]')?.focus({preventScroll:true})
  return
 }
 if(a==='switch'&&(screen==='story'||screen==='daily')){
   restore(screen);close()
   if(s.daily&&read('daily')?.seed!==s.seed&&!save(true))return
   render(true);return
 }
 if(a==='confirm'){
   browseTitle=false
   s=s.daily?H.start(today(),true):H.start((s.seed+1)>>>0)
   close();if(save(true))render(true);return
 }
 if(['buy','answer','next','scan','hint'].includes(a)){
  if(!H.act(s,a,i))return
  if(!save())return
  render(a==='answer'||a==='next')
  if(a==='buy'){play();panel('upgrades',undefined,true);return}
  if(a==='answer'){
   if(s.history.at(-1).correct){play();celebrate()}
   announceReview()
  }
  if(a==='next'&&s.phase==='won'){play();celebrate()}
  if(a==='scan'||a==='hint'){
   const clue=$('.tip')
   clue.focus({preventScroll:true})
   clue.scrollIntoView({block:'nearest'})
  }
  return
 }
 panel(a,i)
}
// After repaint the same point can hold an answer, a staffing decision,
// or a Next button that would skip a resident's response. Keep intentional
// clicks elsewhere and keyboard activations available immediately.
let transition=null
document.addEventListener('click',e=>{
 const button=e.target.closest('button[data-a]')
 if(button&&!button.disabled){
   const action=button.dataset.a
   const verb=action.split(':')[0]
   if(e.detail&&transition&&(transition.answer||verb==='answer'||verb==='next')&&e.timeStamp-transition.time<320&&
      Math.hypot(e.clientX-transition.x,e.clientY-transition.y)<=16){
     e.preventDefault()
     $('h1')?.focus({preventScroll:true})
     return
   }
   transition=e.detail&&['begin','next','jump','answer','switch','rollover','confirm','sync','close'].includes(verb)?
     {time:e.timeStamp,x:e.clientX,y:e.clientY,answer:verb==='answer'}:null
   if(!modal.open)rememberOpener(button)
   dispatch(action)
 }
 if(e.target===modal){
   const b=modal.getBoundingClientRect()
   if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()
 }
})
modal.addEventListener('cancel',e=>{e.preventDefault();close()})
document.addEventListener('keydown',e=>{
 if(!s||atHome()||e.repeat||e.ctrlKey||e.altKey||e.metaKey||modal.open)return
 if(s.phase==='play'&&/^[abcABC]$/.test(e.key)){e.preventDefault();dispatch('answer:'+'abc'.indexOf(e.key.toLowerCase()))}
 if(s.phase==='result'&&e.key==='Enter'&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();dispatch('next')}
})
if(typeof Desk!=='undefined'&&typeof Story!=='undefined'&&getComputedStyle(document.documentElement).getPropertyValue('--story-ready')&&
   typeof H!=='undefined'&&typeof item==='function'&&typeof icon==='function'&&
   typeof CASES!=='undefined'&&CASES.length===32&&getComputedStyle(document.documentElement).getPropertyValue('--bar')){
 restore(mode,true)
 render()
 $('#recovery')?.remove()
 scheduleDay()
 window.addEventListener('focus',checkDay)
 window.addEventListener('pageshow',checkDay)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkDay()})
}


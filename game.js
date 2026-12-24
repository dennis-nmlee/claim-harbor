'use strict'
const $=q=>document.querySelector(q), app=$('#app'),modal=$('#modal')
const memory=new Map()
const read=k=>{
 if(memory.has(k))return memory.get(k)
 try{return JSON.parse(localStorage.getItem('harbor-'+k))}catch{return null}
}
const put=(k,v)=>{
 try{localStorage.setItem('harbor-'+k,JSON.stringify(v));memory.delete(k);return true}
 catch{memory.set(k,v);return false}
}
const today=()=>Number(new Date().toISOString().slice(0,10).replaceAll('-',''))
let zh=read('language')==='zh'||(!read('language')&&navigator.language.toLowerCase().startsWith('zh'))
let sound=read('sound')===true, still=read('still')===true
const datestring=n=>String(n).replace(/^(....)(..)(..)$/, '$1-$2-$3')
let mode=read('mode')==='daily'?'daily':'story'
function resume(key){
  const save=read(key)
  if(save&&H.valid(save)&&save.daily===(key==='daily')&&(!save.daily||save.seed===today()))return save
  return key==='daily'?H.start(today(),true):H.start()
}
if(mode==='daily'&&read('daily')?.seed!==today())mode='story'
let s=resume(mode),screen='',saved=true,timer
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
const btn=(a,html,cls='primary',disable=false)=>`<button class="${cls}" ${attrs(a)} ${disable?'disabled':''}>${html}</button>`
const badge=(i,text)=>`<span class="badge">${item(i,21)}${text}</span>`
const label=(i,txt)=>`<span class="lab">${icon(i,17)}${txt}</span>`
const trustName=()=>t('Trust','信任')
const coinsName=()=>t('Coins','金币')
const scoreName=()=>t('Score','得分')
const dayName=(d=day())=>t('Day '+d,'第 '+d+' 天')
const done=()=>s.phase==='won'||s.phase==='lost'
function save(){
  const runSaved=put(mode,s)
  saved=put('mode',mode)&&runSaved
  if(done()&&s.phase==='won'){
    const k=s.daily?'daily-best':'best', old=read(k)
    if(!old||old.score<s.score||s.daily&&old.seed!==s.seed)put(k,{score:s.score,seed:s.seed})
  }
}
function header(){
 const lang=t('简中','EN'),trust=trustName()
 return `<header>
 <div class="brand">${item('logo',51)}<strong>${t('Claim','理赔')} <em>${t('Harbor','港湾')}</em></strong></div>
 <div class="stats">
  <button class="meter" ${attrs('stats',trust+' '+s.trust+'/100')}>${item('heart',34)}<span><small>${trust}</small><b class="gauge"><i style="width:${s.trust}%"></i></b></span>${s.trust}</button>
  <button ${attrs('upgrades',coinsName()+' '+s.coins)}>${item('coin',34)}${s.coins}</button>
  <button ${attrs('stats',t('Streak','连对')+' '+s.streak)}>${item('fire',34)}${s.streak}</button>
  <button ${attrs('stats',scoreName()+' '+s.score)}>${item('star',34)}${s.score}</button>
 </div>
 <div class="utility">
 ${tool('language',t('简体中文','English'),lang,'lang')}
 ${tool('sound',sound?t('Mute sound','关闭音效'):t('Enable sound','开启音效'),icon(sound?'sound':'mute',22),'audio')}
 ${tool('help',t('How to play','玩法说明'),icon('help',24))}
 ${tool('settings',t('Settings','设置'),icon('settings',23))}
 </div></header>`
}
function dock(){
 const ups=!done()&&s.phase!=='result'&&H.upgrades.some((u,i)=>!H.owns(s,i)&&s.coins>=u.cost&&(u.need<0||H.owns(s,u.need)))
 return `<nav aria-label="${t('Game menu','游戏菜单')}">${[
  ['desk',t('Claims','理赔台'),s.daily?'story':'queue'],['upgrades',t('Upgrades','升级'),'upgrades'],
  ['book',t('Casebook','卷宗'),'book'],['trophy',t('Badges','勋章'),'badges'],
  ['daily',t('Daily','每日挑战'),'daily']
 ].map(([name,title,a])=>`<button class="${(s.daily?'daily':'desk')===name?'active':''}" ${attrs(a)}>${item(name,39)}<span>${title}</span>${name==='upgrades'&&ups?'<i></i>':''}</button>`).join('')}</nav>`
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
 <div class="identity"><h1>${L(names[c.avatar])}</h1><p>${L(c.title)}</p></div>
 <span class="tag ${c.cat}">${icon(({pay:'cash',terms:'shield',review:'report',integrity:'tech'})[c.cat],17)}${L(category[c.cat])}</span>
 </section>`
}
function info(c){
 return `<div class="facts">${label('doc',t('Claim details','申请材料'))}<p>${L(c.facts)}</p></div>
 <div class="rule">${label('shield',t('Policy terms','保单条款'))}<p>${L(c.rule)}</p></div>`
}
function options(c){
 return `<div class="call"><h2>${t('Your decision','你的决定')}</h2><div>
 ${btn('hint',item('hint',22)+t('Hint','提示'),'aid',s.hinted)}
 ${btn('scan',item('scan',22)+t('Scan','扫描')+' <b>'+(H.freeScan(s)?'∞':s.focus)+'</b>','aid',s.removed>=0||(!H.freeScan(s)&&!s.focus))}
 </div></div>
 ${s.hinted?`<div class="tip">${L(c.hint)} <small>${H.freeHint(s)?t('Full points','不扣分'):t('−30 possible points','可得分数减 30')}</small></div>`:''}
 <div class="options">${H.order(s).map((j,i)=>btn('answer:'+i,`<b>${'ABC'[i]}</b><span>${L(c.choices[j])}</span>${icon('right',19)}`,'answer',i===s.removed)).join('')}</div>`
}
function outcome(c){
 const x=s.history.at(-1),good=x.correct
 const next=!s.trust||s.pos===s.deck.length-1?t('View results','查看结果'):s.pos%4===3?t('End shift','完成本班'):t('Next claim','下一案')
 return `<div class="outcome ${good?'good':'oops'}">
 <div class="stamp">${icon(good?'check':'reset',31)}</div>
 <h2>${good?t('Great call!','判断正确！'):t('Review corrected it','复核已纠正')}</h2>
 ${!good?`<p>${t('Your choice','你的选择')} · ${L(c.choices[x.choice])}</p>`:''}
 <strong>${L(c.choices[0])}</strong>
 <p>${L(c.why)}</p>
 <div class="rewards">${badge('heart',fmt(x.trust))}${badge('coin',fmt(x.coins))}${badge('star',fmt(x.points))}</div>
 </div>
 <div class="recap">${btn('record:'+s.pos,icon('book',18)+t('Review file','查看案件'),'simple')}
 <span>${t('Paid now','本次赔付')} <b>${amt(c.paid)}</b></span></div>
 ${btn('next',next+icon('arrow'))}`
}
function breakCard(){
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
 const win=s.phase==='won',key=s.daily?'daily-best':'best'
 return `<section class="summary paper">${item(win?'trophy':'heart',75)}
 <h1>${win?t('Harbor secured!','守护港湾！'):t('Trust ran out','信任已耗尽')}</h1>
 <p>${win?t('You kept the claims desk open through every shift.','你顺利完成了所有班次。'):t('The review team took over. Every case was checked before payment.','复核团队已接手。每宗案件均先复核后赔付。')}</p>
 ${metrics()}
 <p>${t('Best winning score','最佳通关成绩')} · ${Number(read(key)?.score)||0}</p>
 ${btn('book',icon('book')+t('Review decisions','回顾决定'),'secondary')}
 ${btn('reset',icon('reset')+t('Play again','再来一局'))}
 </section>`
}
function render(move=false){
 document.documentElement.lang=zh?'zh-CN':'en'
 document.body.classList.toggle('still',still)
 const c=H.current(s)
 const view=done()?summary():s.phase==='break'?breakCard():fileTop(c)+(s.phase==='play'?info(c)+options(c):outcome(c))+'</article></div>'
 app.innerHTML=header()+`<main><div class="stage ${move?'arrive':''}">${daybar()}${view}</div></main>`+dock()
 if(!saved)app.insertAdjacentHTML('beforeend',`<aside role="alert">${t('Storage off · Progress lasts only in this tab','储存不可用 · 进度仅在此页保留')}</aside>`)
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
 ['upgrades','Crew builder','组建团队',s.owned.length,4,'upgrades','项升级'],
 ['scan','Pattern seeker','追踪线索',s.history.filter(x=>x.correct&&CASES[x.id].cat==='integrity').length,s.daily?2:6,'integrity calls','异常案件判对'],
 ['heart','Trusted voice','深得信赖',s.trust,s.daily?50:95,'trust','信任'],
 ['trophy','Keeper of the bay','港湾守护者',Number(s.phase==='won'),1,'completed run','次通关']
 ]
 return list.map(([ic,en,cn,val,need,a,b])=>`<div class="row ${val>=need?'earned':'locked'}">${item(ic,37)}<span><b>${t(en,cn)}</b><small>${Math.min(val,need)} / ${need} ${t(a,b)}</small></span>${icon(val>=need?'check':'lock',21)}</div>`).join('')
}
function shop(){
 const locked=done()||s.phase==='result'
 return `<div class="balance">${badge('coin',s.coins)} ${locked?t('Resume play to buy upgrades.','请在核赔或换班时购买。'):t('Upgrades last for this run.','升级在本局内持续生效。')}</div>`+
 H.upgrades.map((u,i)=>{
  const have=H.owns(s,i),need=u.need>=0&&!H.owns(s,u.need)
  const status=have?icon('check')+t('Owned','已有'):item('coin',20)+u.cost
  return `<div class="row ${have?'earned':''}"><div class="ric">${icon(u.icon,25)}</div><span><b>${L(u.name)}</b><small>${L(u.desc)}</small>
    ${need?`<small class="needs">${icon('lock',13)} ${L(H.upgrades[u.need].name)}</small>`:''}</span>
    ${btn('buy:'+i,status,'buy',have||locked||need||s.coins<u.cost)}</div>`
 }).join('')
}
function queue(){
 const start=s.pos-s.pos%4
 return subtitle(dayName()+' · '+shift(),dayName()+' · '+shift())+
 s.deck.slice(start,start+4).map((id,j)=>{
  const c=CASES[id],i=start+j,x=s.history[i]
  return btn('record:'+i,face(c.avatar,43)+'<span><b>'+L(names[c.avatar])+'</b><small>'+L(c.title)+'</small></span>'+
  (x?icon(x.correct?'check':'reset'):i===s.pos?t('Now','当前'):icon('lock')),'row',!x)
 }).join('')+txt('Cases arrive in order. Select a reviewed file to see the evidence again.','案件依次到达。点选已复核的案件可重读证据。')+
 (s.plan>=0?subtitle('Shift perk · '+['Community outreach','Quality challenge','Second opinion'][s.plan],'本班加成 · '+['社区服务','质量挑战','双人复核'][s.plan]):'')+
 btn('close',t('Back to desk','回到理赔台'),'primary')
}
function book(){
 if(!s.history.length)return txt('Your completed files will appear here. Review any decision to learn from the evidence.','已处理案件会保存在这里，方便回顾证据与决定。')+btn('close',t('Review the first claim','处理第一案'))
 return metrics()+s.history.map((x,i)=>{
  const c=CASES[x.id]
  return btn('record:'+i,face(c.avatar,41)+'<span><b>#'+serial(x.id)+' · '+L(c.title)+'</b><small>'+L(c.choices[0])+'</small></span>'+icon(x.correct?'check':'reset')+icon('right',16),'row '+(x.correct?'earned':'revised'))
 }).reverse().join('')
}
function record(i){
 const h=s.history[i],c=CASES[h.id]
 return '<div class="row">'+face(c.avatar,50)+'<span><b>'+L(names[c.avatar])+'</b><small>'+L(c.title)+'</small></span></div>'+info(c)+
 subtitle('Your decision','你的决定')+'<p>'+L(c.choices[h.choice])+'</p>'+
 subtitle('After review · '+L(c.choices[0]),'复核结果 · '+L(c.choices[0]))+
 '<p>'+L(c.why)+'</p>'+btn('book',t('All files','全部卷宗'),'secondary')
}
function help(){
 return subtitle('Keep the harbor covered','守护港湾')+txt('Match the evidence to the policy. Choose one decision per case. Complete all shifts with trust above zero to win. There is no timer.','比对材料与条款，每案选择一个决定。完成所有班次且信任大于零即可通关，全程不限时。')+
 txt('A correct call earns 3 trust and 10 coins. A mistake costs 17 trust, resets your streak and earns 2 training coins. Independent review corrects every error before payment. You never earn more by denying claims.','判对可获 3 信任和 10 金币。判错扣 17 信任、连对清零，获得 2 枚学习金币。独立复核会在赔付前纠正错误。拒赔不会带来额外收益。')+
 subtitle('Solve a tricky file','遇到疑难案件')+txt('Hint offers a clue for 30 fewer possible points. Scan removes one wrong answer, normally once per shift. Unused scans expire. Open Upgrades for specialist support.','提示会使本案可得分数减少 30 分。扫描可排除一项错误选项，通常每班一次，用不完不会累积。升级可获得专项支持。')+
 txt('Start at 100 points per correct decision. Each consecutive win adds 10 more, up to 150. A streak of 3 or more earns 3 extra coins per hit. A perfect shift earns 10 coins.','每次判对得 100 分，连对每次再多 10 分，最高 150 分。连续判对 3 案起，每次额外获得 3 金币。全班无误另奖 10 金币。')+
 subtitle('Controls','操作')+txt('Tap a decision or use A, B and C. Press Enter to continue after review. Escape closes a panel. Progress saves on this device.','点按选项或用 A、B、C 键选择。复核后按回车键继续。按 Esc 关闭弹窗。进度自动保存在本机。')+
 txt('Fictional scenarios, policies, codes and amounts for play only. No insurance, medical, financial or legal advice.','案件、保单、编码及金额均为虚构，仅供娱乐，不构成保险、医疗、财务或法律建议。')
}
function extra(){
 const idx=H.packetIndex(s),p=EXTRAS[idx],result=s.packets[idx]
 const cards=H.papers(s).map(id=>{
   const on=s.pins.includes(id),mark=result?id<2?'check':'close':on?'check':'pin'
   return `<button ${attrs('pin:'+id)} aria-pressed="${on}" class="evidence ${result?id<2?'ok':'skip':on?'picked':''}" ${result||!on&&s.pins.length===2?'disabled':''}>
   ${icon(mark,20)} ${L(p.docs[id])}</button>`
 }).join('')
 return `<h3>${L(p.title)}</h3><p>${L(p.prompt)}</p>
 <b>${t('Select two documents','选择两份文件')} · ${s.pins.length}/2</b>
 <div class="grid">${cards}</div>`+
 (result?`<h3>${result.correct?t('File complete!','材料齐全！')+badge('coin','+8'):t('Review the checked pair','查看打勾的两项')}</h3>
 <p>${L(p.why)}</p>`+btn('close',t('Back to shift','返回换班页')):
 txt('One attempt. Earn 8 coins for the right pair. No trust penalty.','仅限一次，选对两份文件可得 8 金币，选错不扣信任。')+
 btn('submit',t('Send for review','提交复核'),'primary',s.pins.length!==2))
}
function content(a,i){
 switch(a){
  case 'extra':return [t('Evidence puzzle','证据拼图'),extra()]
  case 'upgrades':return [t('Team upgrades','团队升级'),shop()]
  case 'queue':return [t('Shift queue','本班案件'),queue()]
  case 'record':return [t('Case file','理赔卷宗')+' #'+serial(s.history[i].id),record(i)]
  case 'book':return [t('Casebook','理赔卷宗'),book()]
  case 'badges':return [t('Badges','勋章'),txt('Progress in this run','本局进度')+badges()]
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
  txt(saved?'Saved locally in this browser.':'Local storage unavailable.',saved?'已自动保存在本机浏览器。':'本机储存不可用。')+
  btn('reset',icon('reset')+t('Restart this run','重新开始本局'),'danger')+
  txt('All members and policies are fictional. This is a game, not professional advice.','会员及条款均为虚构。仅供游戏娱乐，不构成专业意见。')]
  case 'reset':return [t('Restart this run?','重新开始本局？'),txt('This erases your current run and its upgrades. Your other mode and best score are kept.','将清除本局进度和升级。另一模式及最高分将保留。')+btn('confirm',t('Restart','重新开始'),'danger')+btn('close',t('Cancel','取消'),'secondary')]
  case 'daily':
  case 'story': {
   const d=a==='daily',other=resume(a),same=mode===a&&other.seed===s.seed
   return [d?t('Daily challenge','每日挑战'):t('Story mode','故事模式'),
   `<div class="center">${item(d?'daily':'desk',65)}<h3>${d?datestring(other.seed)+' UTC':t('Eight days in the harbor','港湾八日')}</h3></div>`+
   (d?txt('Eight cases, two shifts, 32 trust and 35 starting coins. Everyone gets the same mix today. The set refreshes at midnight UTC.','八宗案件，两班，初始 32 信任及 35 金币。每日题目相同，协调世界时零点更新。'):txt('Follow 32 linked cases across eight shifts. Protect trust and build your team.','八个班次，32 宗彼此关联的案件。守护信任，壮大团队。'))+
   txt('Each mode saves separately.','两种模式独立存档。')+
   subtitle('Completed · '+other.history.length+' / '+other.deck.length,'已处理 · '+other.history.length+' / '+other.deck.length)+
   btn(same?'close':'switch',same?t('Back to desk','返回理赔台'):other.history.length?t('Resume','继续'):t('Start','开始'))+
   (same?btn('reset',t('Restart','重新开始'),'secondary'):'')]
  }
 }
}
function panel(a,i,keep=false){
 const scroll=keep?modal.scrollTop:0
 const [title,body]=content(a,i)
 screen=a
 modal.innerHTML=`<div class="mtop"><h2 id="modalName">${title}</h2>${tool('close',t('Close','关闭'),icon('close'))}</div><div class="mbody">${body}</div>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=scroll
 modal.querySelector('[data-a=close]').focus({preventScroll:true})
}
function close(){screen='';modal.close()}
function announce(msg){
 clearTimeout(timer);$('#notice').textContent=msg
 timer=setTimeout(()=>$('#notice').textContent='',2400)
}
function play(){
 const a=$('#chime')
 if(sound){a.currentTime=0;a.play().catch(()=>{})}
}
function celebrate(){
 if(still||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 for(let j=0;j<20;j++){
  const el=document.createElement('i')
  el.style.cssText='--x:'+(Math.random()*490-245)+'px;--y:'+(-80-Math.random()*210)+'px;--r:'+(Math.random()*500-250)+'deg;background:'+['#ffb92c','#2bdac3','#ff8275','#47bcff','#fac5fd'][j%5]
  $('#fx').append(el);el.onanimationend=()=>el.remove()
 }
}
function run(action){
 const [a,n]=action.split(':'),i=n===undefined?undefined:Number(n)
 const focused=document.activeElement?.dataset.a
 if(a==='close'){close();return}
 if(a==='pin'||a==='submit'){
   if(H.act(s,a,i)){
     save();render();panel('extra',undefined,true)
     if(a==='pin')modal.querySelector('[data-a="pin:'+i+'"]').focus({preventScroll:true})
     else if(s.packets[H.packetIndex(s)].correct)play()
   }
   return
 }
 if(a==='language'||a==='sound'||a==='still'){
  if(a==='language'){zh=!zh;put('language',zh?'zh':'en')}
  if(a==='sound'){sound=!sound;put('sound',sound);play();if(!sound)$('#chime').pause()}
  if(a==='still'){still=!still;put('still',still)}
  render()
  if(screen)panel(screen,i,true)
  else document.querySelector('[data-a="'+focused+'"]')?.focus({preventScroll:true})
  return
 }
 if(a==='switch'){mode=screen;s=resume(mode);close();save();render(true);return}
 if(a==='confirm'){
   s=s.daily?H.start(today(),true):H.start((s.seed+1)>>>0)
   close();save();render(true);return
 }
 if(['buy','answer','next','scan','hint'].includes(a)){
  if(!H.act(s,a,i))return
  save();render(a==='answer'||a==='next')
  if(a==='buy'){play();panel('upgrades',undefined,true);return}
  if(a==='answer'){
   if(s.history.at(-1).correct){play();celebrate()}
   announce(t('Review','复核')+' · '+L(H.current(s).choices[0]))
  }
  if(a==='next'&&s.phase==='won'){play();celebrate()}
  if(a==='scan'||a==='hint'){
   announce(a==='scan'?t('One option removed','已排除一个选项'):L(H.current(s).hint))
   $('.answer:not(:disabled)').focus({preventScroll:true})
  }
  return
 }
 panel(a,i)
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button[data-a]')
 if(button&&!button.disabled)run(button.dataset.a)
 if(e.target===modal){
   const b=modal.getBoundingClientRect()
   if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()
 }
})
modal.addEventListener('cancel',()=>{screen=''})
document.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||modal.open)return
 if(s.phase==='play'&&/^[abcABC]$/.test(e.key)){e.preventDefault();run('answer:'+'abc'.indexOf(e.key.toLowerCase()))}
 if(s.phase==='result'&&e.key==='Enter'&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();run('next')}
})
save();render()


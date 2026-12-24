'use strict'
// All dialogue is fictional. Personal outcomes are computed from the run,
// while the insurer's independent payment review always uses the same rules.
const Story=(()=>{
 const themes=[
  ['Outreach','社区服务'],['Quality','质量挑战'],['Teamwork','双人复核']
 ]
 const symbols=['heart','coin','scan']
 // The two lines after each title follow a particular decision that day.
 const chapters=[
  [2,['The last boat home','回家的末班船'],
   ['Zoe catches the last ferry. She gets her itemized bill into the blue box before boarding.','佐伊赶上了末班船。上船前，她把诊所刚开的明细账单投进了蓝箱子。'],
   ['A reviewer catches Zoe at the pier. She gets the right bill posted just in time.','复核员在码头追上佐伊，她赶在开船前寄出了正确的账单。'],
   ['Tomorrow the clinic closes at noon. How will you handle the rush?','明天诊所中午就关门。你准备如何应对高峰？'],
   [['Open a pier help desk','在码头设服务台'],['Build a receipt checklist','编写收据清单'],['Pair up on late files','两人复核晚到的材料']]],
  [6,['June’s blue envelope','琼的蓝信封'],
   ['June slips your request for a referral into a blue envelope. “I’ll try the clinic again.”','琼把补交转诊单的通知放进蓝信封。“我再去诊所问问。”'],
   ['A reviewer rewrites June’s notice. The clinic agrees to search for a second copy.','复核员改写了琼的通知。诊所答应另找一份转诊单副本。'],
   ['The clinic has a week of unanswered calls.','诊所积压了一周的未回电话。'],
   [['Call waiting members','回电给等待中的会员'],['Sort requests by deadline','按期限整理补件通知'],['Assign a clinic liaison','安排同事对接诊所']]],
  [11,['A replacement invoice','换掉的账单'],
   ['Lily leaves with the corrected bill settled. Her old invoice is finally off the books.','莉莉的更正账单结清了，旧账单也终于作废了。'],
   ['The review desk catches the replacement bill. Lily stays an extra hour to check it.','复核台发现了更正账单。莉莉多等了一小时才核对完。'],
   ['Across the bay, the ferry operator posts a storm watch.','海湾对岸，渡轮公司贴出了风暴预警。'],
   [['Visit the outer pier','走访外港码头'],['Check replacement bills','核对更正账单'],['Train a backup reviewer','培训候补复核员']]],
  [12,['One more night','多住的一晚'],
   ['Noor’s file stays open while the hospital sends its note. “So I don’t have to start again?”','医院补交说明期间，努尔的案件仍在受理。“那我不用从头申请了？”'],
   ['Noor almost starts a second claim. A reviewer keeps her first one open for the hospital note.','努尔差点重新申请。复核员保留了原案，等医院补交说明。'],
   ['From tomorrow, only the morning ferry will sail.','从明天起，只剩早班船了。'],
   [['Set up a callback line','开通回电专线'],['Audit pending requests','检查待补件案件'],['Share the overnight queue','分担夜间积压案件']]],
  [18,['The hospital calls back','医院回电'],
   ['Noor reads your breakdown and spots the guest fee. “Now I can explain it to Dad.”','努尔看懂了你列出的陪护费。“这下我能跟爸爸说清楚了。”'],
   ['A second calculation separates the guest fee. Noor asks for the figures in writing.','复算后分出了陪护费。努尔希望拿到一份书面明细。'],
   ['A clinic reports that its billing system keeps reconnecting.','一家诊所报告称，账单系统一直断线重连。'],
   [['Explain split bills by phone','电话解释分摊账单'],['Reconcile the clinic ledger','核对诊所台账'],['Put two people on intake','安排双人接件']]],
  [20,['Eight matching numbers','八个相同的号码'],
   ['You flag eight matching receipts for individual checks. Sam asks if his file is safe.','你把八张雷同的收据送交逐一核查。山姆来问自己的案子还在不在。'],
   ['Your reviewer reopens eight matching receipts. Sam worries that one number could erase his visit.','复核员重查八张雷同的收据。山姆担心一个号码会抹掉自己的就诊记录。'],
   ['June arrives at the hearing room. Her deadline has passed. She wants to appeal.','琼来到听证室门口。补件期限已过，她要提出申诉。'],
   [['Walk members through appeals','讲解申诉流程'],['Review the invoice sequence','检查发票编号顺序'],['Set up an appeals pair','成立双人申诉组']]],
  [24,['The blue envelope returns','蓝信封回来了'],
   ['June brings a verified copy from the clinic. You reopen her file and the $140 is paid.','琼带来诊所核实过的转诊单副本。你重开了她的案件，赔付了 $140。'],
   ['An appeal reviewer spots the date you missed. June’s $140 is paid before the bank closes.','申诉复核员发现了你漏看的日期。银行关门前，琼收到了 $140。'],
   ['Two blasts of the horn. Ferries stop tomorrow at noon. Four more files before the verdict.','汽笛响了两声。明天中午渡轮停航。裁决公布前，你还有最后四案。'],
   [['Staff the storm hotline','值守风暴热线'],['Check every exception','核对每条例外条款'],['Bring in the reserve team','调入后备团队']]]
 ]
 // The next shift reports how yesterday's choice affected residents.
 const responses=[
  [['Zoe uses your pier desk to get the cashier on the phone.','佐伊在码头服务台联系上了收费员。'],['Zoe checks off the last item on your receipt list.','佐伊在你的收据清单上打了最后一个勾。'],['Your partner checks the bag again and flags five missing letters.','搭档复查了邮袋，登记了五封失踪的信。']],
  [['A callback saves June another trip to the clinic.','一次回电让琼少跑了一趟诊所。'],['June gets a reminder with her exact deadline.','琼收到了注明补件截止日期的提醒。'],['Your liaison finds the right records office for June.','联络员为琼找到了负责的病历室。']],
  [['Outer pier residents get their questions answered before the last boat.','外港居民在末班船前得到了答复。'],['The clinic agrees to label replacement bills clearly.','诊所同意在更正账单上做醒目标注。'],['Your trainee takes the morning queue as the first boat arrives.','第一班船到港时，新人接手了早班队列。']],
  [['Your phone line reaches Noor before she heads to the pier.','努尔还没出门去码头，就接到了你的回电。'],['Your audit finds Noor’s pending request in the overnight mail.','核查时，团队在夜间邮件里找到了努尔的待处理申请。'],['The night team leaves a handover note on Noor’s file.','夜班同事在努尔的卷宗上留下了交接记录。']],
  [['Noor calls back to say her father understood the bill.','努尔回电说爸爸看懂了账单。'],['The clinic gives you a ledger to check against the new files.','诊所送来了台账，供你核对新案件。'],['The second intake clerk keeps the queue moving during the outage.','断网期间，第二位接件员让队伍继续前进。']],
  [['June uses your guide to separate her private papers from her testimony.','琼按照你的指引，把私密材料和公开证词分开放好。'],['Your team saves a copy of the original invoice sequence for audit.','团队为审计保存了原始发票编号记录。'],['A second reviewer helps June put her appeal in date order.','另一位复核员帮琼按日期排好了申诉材料。']],
  [['Dev gets through to your hotline while the ferries are tied up.','渡轮停航期间，德夫打通了你的风暴热线。'],['The exception checklist goes to every desk before the lines fail.','断线前，每个服务台都拿到了例外条款清单。'],['The reserve team walks in just as the first storm calls arrive.','第一批风暴来电响起时，后备团队赶到了。']]
 ]
 function followUp(){
  if(s.daily||s.plan<0||s.pos%4!==0||s.pos<4)return ''
  return `<p class="afterShift">${item(symbols[s.plan],26)}${L(responses[H.packetIndex(s)-1][s.plan])}</p>`
 }
 // Titles and epilogues are revealed only after the matching ending.
 const finales={
  beacon:['star',['A light across the bay','海湾两岸的灯'],
   ['Six months later, a second claims desk opens across the water. Mia carries over the first box of forms. On top is your storm checklist, now used on both shores.','半年后，对岸也开出了理赔服务台。米娅送去第一箱表格，最上面是你们的风暴应急清单。如今两岸都在用。'],
   ['Finish with 85 trust, 29 correct calls and 5 solved puzzles or more. Choose each priority at least once.','通关时信任至少 85，判对至少 29 案，解开至少 5 道拼图，三种工作重点都选过。']],
  archive:['book',['The eighth receipt','第八张收据'],
   ['Your team traces the repeated numbers to a sync fault. Each file gets its own review. Sam pins a copy of his cleared receipt beside the new paper register.','团队查明了重号的原因是同步故障。每份材料都单独复核。山姆把已核清的收据复印件钉在新纸质登记簿旁。'],
   ['Finish with at least 4 puzzles solved and 6 correct integrity decisions.','通关时至少解开 4 道拼图，判对 6 宗异常核查案。']],
  community:['heart',['The pier stays open','码头服务台'],
   ['The ferry resumes. June arrives with a new blue envelope, this time full of questions from neighbors. Your insurer makes the weekly pier clinic permanent.','渡轮复航了。琼带来了一个新蓝信封，这次装的是邻居们的问题。公司决定长期保留每周一次的码头理赔咨询。'],
   ['Choose outreach at least 4 times and finish with 65 trust or more.','选择社区服务至少 4 次，通关时信任不低于 65。']],
  academy:['desk',['A training desk','新人的第一课'],
   ['Your insurer asks you to train the next intake of claims staff. Their first exercise is June’s referral. Someone in the front row asks for the date before you finish reading.','公司请你培训新一批理赔员。第一道练习是琼的转诊单。你还没读完，前排就有人问起了日期。'],
   ['Choose quality at least 4 times and finish with 26 or more correct decisions.','选择质量挑战至少 4 次，通关时判对至少 26 案。']],
  crew:['upgrades',['Two sets of keys','两串钥匙'],
   ['The team writes a rota that covers both sides of the bay. On your first morning off, the desk opens on time. A second set of keys hangs beside yours.','团队排出了覆盖两岸的轮班表。你第一次休息的早晨，服务台照常开门了。你的钥匙旁边多挂了一串。'],
   ['Choose teamwork at least 4 times and finish with 4 or more upgrades.','选择双人复核至少 4 次，通关时拥有至少 4 项升级。']],
  harbor:['logo',['The morning ferry','早班船'],
   ['The insurer keeps your island desk open for another season. On the first ferry back, Mia waves from the deck. She no longer has to cross the bay to ask about a bill.','公司决定让岛上的服务台再运营一季。复航后的第一班船上，米娅朝你挥手。以后她不用再为了问一张账单而渡海了。'],
   ['Finish all 32 files with trust left, without qualifying for a more specialized ending.','守住信任完成全部 32 案，未触发前面的专项结局。']],
  apprentice:['hint',['Back to the training room','回到培训室'],
   ['The regional team takes the queue. On Monday a mentor sits beside you with the first file you missed. You start again together, one line at a time.','区域团队接管了待办案件。周一，导师带着你第一次判错的案件坐到你身边。你们从第一行开始一起重读。'],
   ['Trust reaches zero before the 16th decision.','在第 16 次判断之前，信任已降至零。']],
  relief:['scan',['The relief shift','交班时刻'],
   ['The mainland team takes over. They keep your notes and review each remaining bill. Weeks later, you return to the island as the second reviewer on a rebuilt team.','对岸支援组接手了工作，留下你的笔记，逐一复核剩下的账单。几周后，你回到岛上，担任新团队的第二复核员。'],
   ['Trust reaches zero on or after the 16th decision.','从第 16 次判断起，信任降至零。']]
 }
 const keys=Object.keys(finales)
 if(typeof Plot!=='undefined')keys.forEach((id,i)=>finales[id][2]=Plot.endings[i])
 const seen=id=>read('ending-'+id)===true
 const tally=()=>keys.filter(seen).length
 function collect(){
  const id=H.finale(s)
  if(id&&!seen(id))put('ending-'+id,true)
 }
 const title=()=>t('Before the last ferry','末班船之前')
 const statsLabel=()=>t('Endings','故事结局')+' '+tally()+'/8'
 const scene=n=>`<div aria-hidden="true" class="artwork view${n}"></div>`
 function cover(resume){
  const go=resume?(done()?t('View my ending','查看本局结局'):t('Continue story','继续故事')):t('Start story','开始故事')
  return `<div class="landing">
    <div class="homeTools">
     ${tool('language',t('简体中文','English'),t('简中','EN'),'lang')}
     ${tool('sound',sound?t('Mute sound','关闭音效'):t('Enable sound','开启音效'),icon(sound?'sound':'mute'))}
     ${tool('help',t('How to play','玩法说明'),icon('help'))}
     ${tool('settings',t('Settings','设置'),icon('settings'))}
    </div>
    <main class="welcome">
     <div class="wordmark">${item('logo',78)}<strong>${t('Claim','理赔')} <em>${t('Harbor','港湾')}</em></strong></div>
     <article class="coverCard">
      ${Desk.styling()?Desk.frame(done()&&resume?keys.indexOf(H.finale(s))+1:0,true):scene(done()&&resume?3:0)}
      <div class="welcomeCopy">
       <span class="overline">${icon('shield',17)}${t('Health insurance story','健康保险故事模式')}</span>
       <h1>${title()}</h1>
       <p>${resume?(done()?L(finales[H.finale(s)][1]):dayName()+' · '+shift()+' · '+s.history.length+'/32'):
        t('Eight shifts to save an island claims desk. When letters start disappearing, the date on a single envelope could change everything.','你有八个班次保住海岛理赔站。信件接连失踪，一个信封上的日期可能改变一切。')}</p>
       ${resume?'':`<div class="firstVoice">${face(0,38)}<span>${t('“I took two ferries just to ask about a bill.”','“为问一张账单，我得坐两趟船。”')} <b>${t('Mia','米娅')}</b></span></div>`}
       ${btn('begin',go+icon('arrow',24),'goStory')}
       <div class="morePlay">${btn('daily',item('daily',29)+t('Daily','每日挑战'),'sidePlay')}${btn('endings',item('trophy',28)+statsLabel(),'sidePlay')}</div>
      </div>
     </article>
    </main></div>`
 }

 const journalLabel=()=>t('My story','我的故事')
 const collectionLink=()=>btn('endings',item('trophy',26)+statsLabel(),'secondary')
 const journalLink=()=>btn('journal',icon('book',19)+journalLabel(),'secondary')
 const line=ch=>L(ch[s.history[ch[0]].correct?2:3])
 const resultLine=()=>t('Mia’s final bill is settled at $320.','米娅的最后一张账单获赔 $320。')
 function interlude(){
  const j=H.packetIndex(s),ch=chapters[j],p=s.packets[j]
  const effects=[s.trust===100?t('Trust full · Outreach still counts','信任已满 · 仍计入社区服务'):t('+'+Math.min(6,100-s.trust)+' trust now','立即恢复 '+Math.min(6,100-s.trust)+' 点信任'),t('+15 coins for 3 or 4 correct next shift','下一班判对至少 3 案得 15 金币'),t('+1 scan next shift','下一班额外获得 1 次扫描')]
  return `<section class="summary paper chapter">
    <div class="chapterBody">
     ${Desk.hasFilm()?Desk.frame(j*16+15):scene([0,1,0,1,2,1,2][j])}
     <div class="chapterCopy">
      <div class="overline">${dayName()} · ${H.correctToday(s)}/4 ${t('correct','判对')} ${s.bonus?badge('coin','+'+s.bonus):''} ${s.healed?badge('heart','+'+s.healed):''}</div>
      <h1>${L(ch[1])}</h1>
      <p>${line(ch)} ${L(ch[4])}</p>
     </div>
    </div>
    <div class="pathChoice">
     <div class="sideBySide">
      ${btn('extra',item('desk',26)+t('Puzzle','证据拼图')+(p?(p.correct?icon('check',17):t(' · Review',' · 回顾')):badge('coin','+8')),'bonuslink')}
      ${btn('upgrades',item('upgrades',25)+t('Team','升级')+badge('coin',s.coins),'buylink')}
     </div>
     <h2>${t('Choose for day '+(j+2),'为第 '+(j+2)+' 天选择工作重点')}</h2>
     ${ch[5].map((pair,i)=>btn('next:'+i,item(symbols[i],32)+'<span><b>'+L(pair)+'</b><small>'+effects[i]+'</small></span>'+icon('right',18),'perk')).join('')}
     ${btn('journal',icon('book',17)+journalLabel()+' · '+statsLabel(),'storyLink')}
    </div>
  </section>`
 }
 const stateLine=()=>{
  const {packets,integrity,plans}=H.storyStats(s)
  return `<div class="routeStats">${themes.map((pair,i)=>`<div>${item(symbols[i],24)}${L(pair)} <b>×${plans[i]}</b></div>`).join('')}</div><p class="runFacts">${t(packets+' puzzles solved · '+integrity+' correct integrity calls · '+s.owned.length+' upgrades','解开 '+packets+' 道拼图 · 判对 '+integrity+' 宗异常核查案 · '+s.owned.length+' 项升级')}</p>`
 }
 function summary(){
  const id=H.finale(s),entry=finales[id],win=s.phase==='won'
  const lostAtBell=!win&&s.history.length===32
  const lastNotice=lostAtBell?resultLine()+' '+t('Mia reaches for the bell. The handover call comes first.', '米娅伸手去拿铃，交接电话先响了。')+' ':''
  const goodbye=win?(s.history[31].correct?t('Mia smiles. “That’s what I got, too.”','米娅笑了。“我也算出了这个数。”'):t('Mia checks the revised figures. “Thanks for putting it right.”','米娅核对了复算的金额。“谢谢你们改了过来。”')):''
  return `<section class="summary paper finale" data-ending="${id}">
    <div class="chapterBody">
     ${Desk.styling()?Desk.frame(keys.indexOf(id)+1,true):scene(win?3:id==='apprentice'?1:2)}
     <div class="chapterCopy">
      <div class="overline">${item(entry[0],28)}${win?t('All 8 shifts complete','八个班次全部完成'):t('Trust ran out · Day '+day(),'信任耗尽 · 第 '+day()+' 天')}</div>
      <h1>${L(entry[1])}</h1>
      <p>${win?resultLine()+' '+goodbye+' ':lastNotice}${L(entry[2])}</p>
     </div>
    </div>
    <div class="pathChoice">
     <p class="reason">${L(entry[3])}</p>
     ${stateLine()}
     ${metrics()}
     <p class="runFacts">${t('Best winning score','最佳通关成绩')} · ${bestWin()??'—'}</p>
     <div class="sideBySide">${journalLink()}${collectionLink()}</div>
     <div class="sideBySide">${btn('book',icon('book',18)+t('Review files','回顾卷宗'),'secondary')}${btn('reset',icon('reset',18)+t('Play again','再来一局'))}</div>
    </div>
   </section>`
 }
 function endings(){
  return `<p>${t('Open a card for its conditions. The first matching ending wins. Your collection stays here across replays.','点开卡片查看条件。按列表顺序解锁第一个符合条件的结局。重新开始会保留已收集的结局。')}</p>
   <div class="gallery">${keys.map((id,i)=>{
    const [symbol,name,epilogue,condition]=finales[id],found=seen(id)
    return `<details class="${found?'found':'sealed'}" data-story="${id}">
     <summary>${found?item(symbol,33):icon('lock',22)}<span>${found?L(name):t('Ending '+(i+1),'结局 '+(i+1))}</span>${icon('right',18)}</summary>
     ${found?(Desk.styling()?Desk.frame(i+1,true):'')+'<p>'+L(epilogue)+'</p>':''}<p>${L(condition)}</p></details>`
   }).join('')}</div>`
 }
 function journal(){
  const path=H.path(s),id=H.finale(s)
  return `<div class="journal">${stateLine()}${collectionLink()}
   <h3>${title()}</h3>
   <p>${t('Mia took two ferries to ask about a bill. You have eight shifts to prove to the insurer that the island needs a local desk.','米娅为问一张账单坐了两趟船。公司给了你八个班次，证明岛上需要一个理赔服务台。')}</p>
   ${path.includes(-1)?txt('An older save did not record some choices. Only known priorities count.','旧存档没有记录部分选择。仅已知的工作重点计入结局。'):''}
   ${chapters.map((ch,j)=>{
    if(j>=path.length&&!(j===path.length&&s.phase==='break'))return ''
    const action=path[j]
    // A staffing decision is known immediately. Its consequence arrives only
    // when the first file of the following shift has actually been reviewed.
    const reported=s.history.length>(j+1)*4
    return `<article><b>${dayName(j+1)} · ${L(ch[1])}</b><p>${line(ch)}</p>
     ${action>=0?`<strong>${item(symbols[action],25)}${L(ch[5][action])}</strong>`:''}
     ${action>=0&&reported?`<small>${L(responses[j][action])}</small>`:''}</article>`
   }).join('')}
   ${id?`<article><b>${L(finales[id][1])}</b><p>${L(finales[id][2])}</p></article>`:s.phase==='break'?'':`<article><b>${dayName()} · ${shift()}</b><p>${s.history.length}/32 ${t('claims reviewed','案已复核')}</p></article>`}
   </div>`
 }
 return {cover,followUp,collect,interlude,summary,journal,endings,statsLabel,collectionLink,journalLink,journalLabel}
})()

'use strict'
// Pure local rules. No network, player clock, or real claims inputs.
const H = ((cases) => {
  const upgrades = [
    [30,-1,'cash','Benefits calculator','赔付计算器','Free scan on payment cases.','金额核算案件可免费扫描。'],
    [35,-1,'report','Policy index','条款索引','Hints keep full points on coverage cases. +2 trust for each correct coverage call.','保障条款案件用提示不扣分，判对额外 +2 信任。'],
    [35,-1,'teams','Review team','复核团队','Evidence cases cost 8 less trust on an error.','证据核查案件判错时少扣 8 点信任。'],
    [40,-1,'shield','Fraud alerts','异常预警','Free scan on integrity cases. Alerts only guide review.','异常案件可免费扫描，预警仅辅助复核。'],
    [55,0,'board','Code & cost match','编码与费用比对','Correct payment or integrity calls earn 45 extra points.','金额核算或异常案件判对多得 45 分。'],
    [55,1,'spark','AI adjudication aid','智能核赔助手','Free scan on coverage cases and full hint points on every case.','保障条款案件免费扫描，所有案件用提示均不扣分。'],
    [60,2,'reach','Member liaison','会员联络员','Restore 7 trust after each complete shift, if trust remains.','每班结束若信任未归零，恢复 7 点。'],
    [55,3,'tech','Evidence network','证据关联图','Free scan on evidence cases. Correct integrity calls restore 5 extra trust.','证据核查案件免费扫描，异常案件判对额外 +5 信任。'],
    [45,-1,'events','Peer coaching','同伴辅导','Gain one extra scan now and per future shift.','立即及之后每班多一次扫描。'],
    [70,8,'score','Quality circle','质控小组','First mistake each future shift costs 7 less trust.','从下一班起，每班首次判错少扣 7 点信任。'],
    [50,-1,'deals','Team rhythm','团队默契','Earn 3 extra coins per correct call on a streak of 3 or more.','从连续第 3 次判对开始，每次多得 3 金币。'],
    [75,10,'collection','Harbor fellowship','港湾学院','Every correct call on a streak of 4+ earns 85 bonus points.','从连续第 4 次判对开始，每次多得 85 分。']
  ].map(([cost,need,icon,en,zh,a,b])=>({cost,need,icon,name:[en,zh],desc:[a,b]}))
  function random(seed){
    let x = seed >>> 0
    return () => (x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296
  }
  function shuffle(a,rng){
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(rng()*(i+1))
      ;[a[j],a[i]]=[a[i],a[j]]
    }
    return a
  }
  function start(seed=1,daily=false){
    const r=random(seed), deck=cases.map((_,i)=>i)
    if(daily) {
      // Two distinct selections from each category; no repeats.
      const pick=['pay','terms','integrity','review'].map(cat=>shuffle(deck.filter(i=>cases[i].cat===cat),r))
      deck.splice(0,deck.length,...[0,1].flatMap(k=>shuffle(pick.map(group=>group[k]),r)))
    }
    const coins=daily?35:10
    return {v:1,seed,daily,deck,pos:0,phase:'play',trust:daily?32:70,coins,earned:coins,used:0,
      score:0,streak:0,best:0,right:0,paid:0,owned:[],hinted:false,removed:-1,focus:1,
      history:[],plan:-1,guard:false,bonus:0,healed:0,packets:Array(7).fill(null),pins:[],
      ...(daily?{}:{route:[]})}
  }
  const current=s=>cases[s.deck[s.pos]]
  const order=s=>shuffle([0,1,2],random((Math.imul(s.seed+13,2654435761)^Math.imul(s.pos+1,6971))>>>0))
  const owns=(s,i)=>s.owned.includes(i)
  const price=(s,i)=>upgrades[i].cost
  const crewTarget=s=>s.daily?3:4
  const scanUpgrade={pay:0,terms:5,integrity:3,review:7}
  const freeScan=s=>owns(s,scanUpgrade[current(s).cat])
  const freeHint=s=>(!s.daily&&s.pos<4)||owns(s,5)||(owns(s,1)&&current(s).cat==='terms')
  const correctToday=s=>s.history.slice(s.pos-s.pos%4).filter(x=>x.correct).length
  const packetIndex=s=>Math.floor(s.pos/4)
  const papers=s=>shuffle([0,1,2,3],random((Math.imul(s.seed+315,24751)^Math.imul(s.pos,45247))>>>0))
  // Older saves kept only the active shift's plan. Leave the rest unknown
  // instead of assigning choices the player may not have made.
  function path(s){
    if(s.daily)return []
    if(s.route!==undefined)return s.route.slice()
    const choices=Array(packetIndex(s)).fill(-1)
    if(choices.length)choices[choices.length-1]=s.plan
    return choices
  }
  function storyStats(s){
    const plans=[0,0,0]
    for(const choice of path(s))if(choice>=0)plans[choice]++
    const packets=s.packets.filter(packet=>packet?.correct).length
    const integrity=s.history.filter(x=>x.correct&&cases[x.id].cat==='integrity').length
    return {packets,integrity,plans}
  }
  // Decide from the saved run alone. The first qualifying ending wins.
  function finale(s){
    if(s.daily)return null
    if(s.phase==='lost')return s.history.length<16?'apprentice':'relief'
    if(s.phase!=='won')return null
    const {packets,integrity,plans}=storyStats(s)
    if(s.trust>=85&&s.right>=29&&packets>=5&&!plans.includes(0))return 'beacon'
    if(packets>=4&&integrity>=6)return 'archive'
    if(plans[0]>=4&&s.trust>=65)return 'community'
    if(plans[1]>=4&&s.right>=26)return 'academy'
    if(plans[2]>=4&&s.owned.length>=4)return 'crew'
    return 'harbor'
  }
  // Daily cannot earn the 115 needed for coaching + Quality circle before
  // its last shift. Story can still buy it at the penultimate break.
  function futureOnly(s,i){
    if(i===9)return s.daily||s.pos>=s.deck.length-4
    if(s.phase!=='play'||s.pos<s.deck.length-4)return false
    const remaining=s.deck.slice(s.pos).map(id=>cases[id].cat)
    const scan=cat=>remaining.includes(cat)&&(current(s).cat!==cat||s.removed===-1)
    const combo=next=>s.coins>=price(s,i)+price(s,next)
    // Keep an otherwise expired prerequisite if its specialist can still
    // be bought and used together with it.
    switch(i){
      case 0:return !scan('pay')&&!(combo(4)&&remaining.some(c=>c==='pay'||c==='integrity'))
      case 1:return !remaining.includes('terms')&&!combo(5)
      case 2:return !remaining.includes('review')&&!combo(6)
      case 3:return !scan('integrity')&&!(combo(7)&&(scan('review')||remaining.includes('integrity')))
      case 4:return !remaining.some(c=>c==='pay'||c==='integrity')
      case 5:return remaining.length===1&&current(s).cat==='terms'&&s.removed!==-1
      case 7:return !scan('review')&&!remaining.includes('integrity')
      // On the last shift an extra scan expires unused when the existing
      // allowance already covers every unscanned file without free scans.
      case 8:return remaining.filter((cat,j)=>(j>0||s.removed===-1)&&!owns(s,scanUpgrade[cat])).length<=s.focus
      case 10:return s.streak+remaining.length<4||(remaining.length===1&&!combo(11))
      case 11:return s.streak+remaining.length<4
      default:return false
    }
  }
  function canBuy(s,i){
    if(!Number.isInteger(i)||i<0||i>=upgrades.length)return false
    const u=upgrades[i]
    return (s.phase==='play'||s.phase==='break')&&!owns(s,i)&&s.coins>=u.cost&&
      (u.need<0||owns(s,u.need))&&!futureOnly(s,i)
  }
  function award(s,n){s.coins+=n;s.earned+=n}
  // Cross-checks are optional. A submitted pair can never be paid twice.
  const slipCount=p=>p<4?0:p<12?4:p<24?5:6
  const slips=s=>shuffle(Array.from({length:slipCount(s.pos)},(_,i)=>i),random(Math.imul(s.seed+37,17623)^Math.imul(71+s.pos,53639)))
  function act(s,action,i) {
    if(s.phase==='won'||s.phase==='lost')return false
    if(s.phase==='break'&&!s.daily&&!s.packets[packetIndex(s)]){
      if(action==='pin'&&[0,1,2,3].includes(i)){
        const k=s.pins.indexOf(i)
        if(k>=0)s.pins.splice(k,1)
        else if(s.pins.length===2)return false
        else s.pins.push(i)
        return true
      }
      if(action==='submit'&&s.pins.length===2){
        const correct=s.pins.every(id=>id<2)
        s.packets[packetIndex(s)]={ids:s.pins.slice(),correct}
        if(correct)award(s,8)
        return true
      }
    }
    if(action==='buy'){
      if(!canBuy(s,i))return false
      const u=upgrades[i]
      s.coins-=u.cost;s.used+=u.cost;s.owned.push(i)
      if(i===8&&s.phase==='play')s.focus++
      return true
    }
    if(action==='next'&&s.phase==='result'){
      if(s.trust<=0){s.phase='lost';return true}
      if(s.pos%4===3){
        const hit=correctToday(s)
        s.bonus=(hit===4?10:0)+(s.plan===1&&hit>=3?15:0)
        award(s,s.bonus)
        s.healed=owns(s,6)?Math.min(7,100-s.trust):0
        s.trust+=s.healed
        s.phase=s.pos===s.deck.length-1?'won':'break'
        return true
      }
      advance(s)
      return true
    }
    if(action==='next'&&s.phase==='break'){
      if(i!==undefined&&![0,1,2].includes(i))return false
      if(!s.daily)s.route=path(s).concat(i??0)
      s.plan=i??0
      if(s.plan===0)s.trust=Math.min(s.trust+6,100)
      s.focus=1+Number(owns(s,8))+Number(s.plan===2)
      s.guard=owns(s,9)
      advance(s)
      return true
    }
    if(s.phase!=='play')return false
    if(!s.daily&&s.pos>=4&&!s.checks?.[s.pos]){
      if(action==='mark'&&Number.isInteger(i)&&i>=0&&i<slipCount(s.pos)){
        const marks=s.marks||[],k=marks.indexOf(i)
        if(k!==-1)marks.splice(k,1)
        else if(marks.length<2)marks.push(i)
        else return false
        s.marks=marks
        return true
      }
      if(action==='verify'&&s.marks?.length===2){
        const correct=s.marks.every(x=>x<2)
        const gain=correct?Math.min(2,100-s.trust):0
        s.checks??=Array(32).fill(null)
        s.checks[s.pos]={ids:s.marks,correct,gain}
        delete s.marks
        s.trust+=gain
        return true
      }
    }
    if(action==='hint'&&!s.hinted){s.hinted=true;return true}
    if(action==='scan'&&s.removed<0&&(freeScan(s)||s.focus>0)){
      if(!freeScan(s))s.focus--
      s.removed=order(s).indexOf((s.pos+s.seed)%2+1)
      return true
    }
    if(action!=='answer'||![0,1,2].includes(i)||i===s.removed)return false
    const c=current(s),choice=order(s)[i],correct=choice===0,old=s.trust
    s.streak=correct?s.streak+1:0
    s.best=Math.max(s.best,s.streak)
    const points=correct?100+Math.min(s.streak-1,5)*10-(s.hinted&&!freeHint(s)?30:0)
      +(owns(s,4)&&['pay','integrity'].includes(c.cat)?45:0)+(owns(s,11)&&s.streak>=4?85:0):0
    const coins=correct?10+(s.streak>=3?(owns(s,10)?6:3):0):2
    if(correct){
      s.right++
      s.trust=Math.min(100,s.trust+3+(c.cat==='terms'&&owns(s,1)?2:0)+(c.cat==='integrity'&&owns(s,7)?5:0))
    }else{
      s.trust=Math.max(0,s.trust-(!s.daily&&s.pos<4?7:17-(c.cat==='review'&&owns(s,2)?8:0)-(s.guard?7:0)))
      s.guard=false
    }
    // Independent final review corrects mistakes before any disbursement.
    delete s.marks
    s.paid+=c.paid;s.score+=points;award(s,coins)
    s.history.push({id:s.deck[s.pos],choice,correct,points,coins,trust:s.trust-old,scan:s.removed>=0,hint:s.hinted})
    s.phase='result'
    return true
  }
  function advance(s){
    s.pos++;s.phase='play';s.hinted=false;s.removed=-1;s.bonus=0;s.healed=0;s.pins=[]
  }
  // Check the ledger before a saved run can replace its backup. A result
  // hasn't yet earned a shift award, even on the last file of the shift.
  function ledger(s){
    const closed=s.phase==='break'||s.phase==='won'
    const plans=s.daily?[s.plan]:path(s)
    let earned=s.daily?35:10,unknown=0,bonus=0,hits=0
    for(const entry of s.packets)if(entry?.correct)earned+=8
    for(let p=0;p<s.history.length;p++){
      const x=s.history[p]
      earned+=x.coins
      if(x.correct)hits++
      if(p%4!==3||p===s.pos&&!closed)continue
      const plan=p<4?null:plans[Math.floor(p/4)-1]
      const award=(hits===4?10:0)+(plan===1&&hits>=3?15:0)
      earned+=award
      if(plan===-1&&hits>=3)unknown++
      if(p===s.pos)bonus=award
      hits=0
    }
    // Pre-journal saves lost earlier priorities. Each missing quality
    // choice can account for exactly one award on an eligible shift.
    const extra=s.earned-earned
    if(extra<0||extra>15*unknown||extra%15!==0||s.bonus!==bonus||
       s.healed>7||s.healed&&(!closed||!owns(s,6)))return false
    if(!s.daily&&plans.includes(-1))return true
    // History has actual deltas, including the introductory rules used
    // when the file was decided. It doesn't date the liaison purchase.
    // Check each possible first shift of healing, including a purchase
    // just after settlement, without rewriting any historical decisions.
    for(let first=owns(s,6)?0:8;first<=8;first++){
      let trust=s.daily?32:70,healed=0,p=0
      for(;p<=s.pos;p++){
        if(trust<=0)break
        const shift=Math.floor(p/4)
        if(p&&p%4===0&&plans[shift-1]===0)trust=Math.min(100,trust+6)
        const check=s.checks?.[p]
        if(check?.correct){
          if(check.gain!==Math.min(2,100-trust))break
          trust+=check.gain
        }
        const entry=s.history[p]
        if(!entry)continue
        trust+=entry.trust
        if(trust<0||trust>100||trust===0&&(p!==s.pos||closed))break
        if(p%4===3&&(p!==s.pos||closed)&&shift>=first){
          const gain=Math.min(7,100-trust)
          if(p===s.pos)healed=gain
          trust+=gain
        }
      }
      if(p>s.pos&&s.trust===trust&&s.healed===healed)return true
    }
    return false
  }
  // Upgrades can have been bought after a decision. A past reward must
  // fit some combination available to that category and streak. Older
  // Story saves could have charged a hint on the first four files.
  function validPoints(s,x,streak){
    const base=100+10*Math.min(5,streak-1)
    const cat=cases[x.id].cat
    const match=owns(s,4)&&(cat==='pay'||cat==='integrity')
    const fellowship=owns(s,11)&&streak>=4
    const noCharge=!x.hint||!s.daily&&x.id<4||owns(s,5)||cat==='terms'&&owns(s,1)
    for(let fee=noCharge?0:30;fee<=(x.hint?30:0);fee+=30){
      const extra=x.points+fee-base
      if(extra===0||extra===45&&match||extra===85&&fellowship||extra===130&&match&&fellowship)return true
    }
    return false
  }
  function valid(s){
    if(!s||s.v!==1||typeof s.daily!=='boolean'||!Number.isSafeInteger(s.seed)||s.seed<0||
       !['play','result','break','won','lost'].includes(s.phase))return false
    const pair=(arr,p)=>Array.isArray(arr)&&arr.length<=2&&new Set(arr).size===arr.length&&
      arr.every(i=>Number.isInteger(i)&&i>=0&&i<slipCount(p))
    if(s.checks!==undefined&&(s.daily||!Array.isArray(s.checks)||s.checks.length!==32||
       !s.checks.every((c,p)=>c===null||c&&p>=4&&p<=s.pos&&pair(c.ids,p)&&c.ids.length===2&&
         c.correct===c.ids.every(id=>id<2)&&Number.isInteger(c.gain)&&c.gain>=0&&c.gain<=(c.correct?2:0))))return false
    if(s.marks!==undefined&&(s.daily||s.phase!=='play'||s.pos<4||s.checks?.[s.pos]||!pair(s.marks,s.pos)))return false
    const docs=a=>Array.isArray(a)&&a.length<=2&&new Set(a).size===a.length&&a.every(i=>[0,1,2,3].includes(i))
    if(!docs(s.pins)||!Array.isArray(s.packets)||s.packets.length!==7||
       !s.packets.every(x=>x==null||docs(x.ids)&&x.ids.length===2&&x.correct===x.ids.every(i=>i<2)))return false
    if(!['pos','trust','coins','earned','used','score','streak','right','paid','best','focus','bonus','healed']
      .every(k=>Number.isSafeInteger(s[k])&&s[k]>=0))return false
    if(!Array.isArray(s.deck)||JSON.stringify(s.deck)!==JSON.stringify(start(s.seed,s.daily).deck)||
      s.pos>=s.deck.length||s.trust>100||s.focus>3||s.coins!==s.earned-s.used||
      !Array.isArray(s.owned)||new Set(s.owned).size!==s.owned.length||
      !s.owned.every((i,j)=>Number.isInteger(i)&&upgrades[i]&&(upgrades[i].need<0||
        s.owned.slice(0,j).includes(upgrades[i].need)))||
      s.used!==s.owned.reduce((x,i)=>x+price(s,i),0))return false
    if(![-1,0,1,2].includes(s.removed)||s.removed===order(s).indexOf(0)||![-1,0,1,2].includes(s.plan)||
      typeof s.hinted!=='boolean'||typeof s.guard!=='boolean'||!Array.isArray(s.history)||
      s.history.length!==s.pos+Number(s.phase!=='play')||
      !s.history.every((x,j)=>x&&x.id===s.deck[j]&&[0,1,2].includes(x.choice)&&x.correct===(x.choice===0)))return false
    if(s.started!==undefined&&(s.daily||typeof s.started!=='boolean'))return false
    if(s.route!==undefined){
      if(s.daily||!Array.isArray(s.route)||s.route.length!==packetIndex(s)||
        (s.route.length&&s.route.at(-1)!==s.plan))return false
      let known=false
      for(const choice of s.route){
        if(choice===-1&&!known)continue
        if(![0,1,2].includes(choice))return false
        known=true
      }
    }
    if(!s.history.every(x=>[x.points,x.coins,x.trust].every(Number.isSafeInteger)&&typeof x.hint==="boolean"&&typeof x.scan==="boolean")||
      s.score!==s.history.reduce((n,x)=>n+x.points,0)||s.paid!==s.history.reduce((n,x)=>n+cases[x.id].paid,0)||s.right!==s.history.filter(x=>x.correct).length)return false
    // Validate against what actually happened. An upgrade can have been
    // bought mid-shift, so ownership alone does not imply an active guard.
    let streak=0,best=0
    for(const x of s.history){
      streak=x.correct?streak+1:0
      best=Math.max(best,streak)
      if(x.correct){
        if(x.trust<0||x.trust>8||!validPoints(s,x,streak))return false
        if(streak<3?x.coins!==10:x.coins!==13&&!(owns(s,10)&&x.coins===16))return false
      }else if(x.trust>=0||x.trust< -17||x.points!==0||x.coins!==2)return false
    }
    if(streak!==s.streak||best!==s.best||(s.pos<4)!==(s.plan===-1)||
      s.focus>1+Number(owns(s,8))+Number(s.plan===2)||
      s.guard&&(!owns(s,9)||s.daily||s.pos<8||s.history.slice(s.pos-s.pos%4).some(x=>!x.correct)))return false
    if(s.removed!==-1&&s.removed!==order(s).indexOf((s.pos+s.seed)%2+1))return false
    if(s.phase!=='play'){
      const last=s.history.at(-1)
      if(s.hinted!==last.hint||(s.removed!==-1)!==last.scan||order(s)[s.removed]===last.choice)return false
    }
    const puzzle=s.phase==='break'&&!s.daily
    if(!puzzle&&s.pins.length||s.packets.some((x,j)=>x&&(s.daily||j>=packetIndex(s)+Number(puzzle))))return false
    if(puzzle&&s.packets[packetIndex(s)]&&s.packets[packetIndex(s)].ids.join()!==s.pins.join())return false
    return (s.phase!=='break'||(s.pos%4===3&&s.pos<s.deck.length-1))&&(s.phase!=='won'||s.pos===s.deck.length-1)&&
      (s.phase==='result'||(s.phase==='lost')===(s.trust===0))&&ledger(s)
  }
  return {start,act,cases,upgrades,order,current,price,owns,canBuy,futureOnly,crewTarget,valid,freeScan,freeHint,correctToday,papers,packetIndex,path,storyStats,finale,slips,slipCount}
})(typeof module==='undefined'?(typeof CASES==='undefined'?[]:CASES):require('./cases.js'))
if(typeof module!=='undefined')module.exports=H

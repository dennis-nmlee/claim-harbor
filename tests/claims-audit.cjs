'use strict'
// node tests/claims-audit.cjs [older-engine.js ...]
// Use optional local engine.js files to check earlier real save formats.
// No browser, player records, third party packages or network needed.
const assert=require('node:assert/strict')
const path=require('node:path')
const H=require('../engine.js')
const papers=require('../receipts.js')
const puzzles=require('../extras.js')
const clone=s=>JSON.parse(JSON.stringify(s))
function advance(s,action,id){
  assert.ok(H.act(s,action,id),action+' at file '+(s.pos+1))
  assert.ok(H.valid(clone(s)),action+' created invalid save')
}
function decide(s,hit=true){
  advance(s,'answer',H.order(s).indexOf(hit?0:1))
  advance(s,'next')
}
function reach(s,index,priority=2){
  while(s.pos<index){
    if(s.phase==='break')advance(s,'next',priority)
    else decide(s)
  }
}
const pending=[3,4,7,8,13,21,24,30]
for(const [p,file] of H.cases.entries()){
  const id=p+1
  if(id===9){
    assert.equal(file.disposition,'declined')
    assert.match(file.choices[0][0],/appeal/)
    assert.match(file.choices[0][1],/申诉/)
  }else if(pending.includes(id))assert.equal(file.disposition,'pending')
  else assert.ok(file.paid>0)
  assert.equal(!!file.disposition,file.paid===0)
}
// The panel files on both ends of these disputes belong to the same person.
for(const [a,b] of [[3,5],[6,29],[7,25],[8,12],[11,27],[13,19],[21,31],[24,28]]){
  assert.equal(H.cases[a-1].avatar,H.cases[b-1].avatar)
}
const checkLines=([en,zh],a,b)=>{assert.match(en,a);assert.match(zh,b)}
checkLines(H.cases[5].facts,/clinics were accessible/,/正常到达/)
checkLines(H.cases[28].rule,/all network clinics.*unreachable/,/所有在网诊所均无法到达/)
checkLines(H.cases[8].facts,/mailed.*day 30.*logged.*day 35/,/30 天.*寄出.*35 天登记/)
checkLines(papers[8].docs[2][1],/Logged.*35/,/35 天登记/)
checkLines(H.cases[30].facts,/same ID and time on eight bills/,/八张账单.*相同.*时间/)
checkLines(papers[30].docs[2][1],/one ID and time.*eight bills/,/八张账单.*同一编号和时间/)
checkLines(H.cases[31].rule,/\$50 deductible/,/\$50 免赔额/)
checkLines(puzzles[3].docs[0],/Standard cabins.*boarding/,/登船时普通舱/)

// Is there any way to use one more scan? The four categories each appear
// once in the last shift. Count paid, unused slots independently of the UI.
let offers=0
for(const daily of [false,true])for(const seed of [1,2,37,42,20261225]){
  for(const plan of [0,1,2])for(const alreadyFree of [false,true]){
    const s=H.start(seed,daily)
    reach(s,s.deck.length-4,plan)
    if(alreadyFree)advance(s,'buy',0)
    while(s.phase!=='won'){
      for(const now of [false,true]){
        const copy=clone(s)
        if(now&&!H.act(copy,'scan'))continue
        const needed=copy.deck.slice(copy.pos+Number(now)).filter(id=>
          !alreadyFree||H.cases[id].cat!=='pay').length
        const want=needed>copy.focus
        assert.equal(H.futureOnly(copy,8),!want)
        const before=clone(copy)
        assert.equal(H.act(copy,'buy',8),want)
        if(want){
          assert.equal(copy.focus,before.focus+1)
          assert.equal(copy.coins,before.coins-45)
        }else assert.deepEqual(copy,before)
        offers++
      }
      decide(s)
    }
  }
}
// A final-shift recovery still matters after a miss, even at full trust now.
const last=H.start()
reach(last,31)
assert.equal(last.trust,100)
advance(last,'buy',2)
advance(last,'buy',6)
decide(last,false)
assert.equal(last.trust,90)
assert.equal(last.healed,7)
const start=H.start()
for(const bad of [{coins:310,earned:310},{trust:4},{healed:1},{bonus:1}]){
  assert.equal(H.valid({...start,...bad}),false)
}
reach(start,4,1)
advance(start,'mark',0);advance(start,'mark',1);advance(start,'verify')
const altered=clone(start)
altered.checks[4].gain=0
assert.equal(H.valid(altered),false)
const falsePoints=clone(start)
falsePoints.score++
falsePoints.history[0].points++
assert.equal(H.valid(falsePoints),false)
reach(start,7)
decide(start)
assert.equal(start.bonus,25)
assert.equal(H.valid({...start,bonus:10}),false)
assert.equal(H.valid({...start,earned:start.earned-15,coins:start.coins-15}),false)
assert.equal(H.valid({...last,healed:6}),false)
assert.equal(H.valid({...last,trust:99}),false)
console.log('Passed disposition, linked claims, ledger recovery and',offers,'scan offers.')

// Mutate only through the engine under test. Read every serialized state
// with today's loader, including partial inspections, purchases between
// decisions, old opening penalties and saves without a staffing journal.
function compatibility(engine,label){
  let random=0x104928af
  function roll(n){
    random=(Math.imul(random,1664525)+1013904223)>>>0
    return Math.floor((random/4294967296)*n)
  }
  let checked=0,wins=0,losses=0
  for(const daily of [false,true])for(let seed=1;seed<=256;seed++){
    const s=engine.start(seed,daily)
    function check(){
      const copy=clone(s)
      assert.ok(H.valid(copy),label+' save rejected '+JSON.stringify(copy))
      checked++
    }
    function go(action,id){
      if(!engine.act(s,action,id))return false
      check()
      return true
    }
    check()
    for(let step=0;s.phase!=='won'&&s.phase!=='lost';step++){
      assert.ok(step<100,'Deadlock')
      if(s.phase==='result'){assert.ok(go('next'));continue}
      for(let k=roll(4);k>0;k--)go('buy',roll(12))
      if(s.phase==='break'){
        if(!daily&&roll(2)){
          go('pin',0);go('pin',1+roll(2));go('submit')
        }
        assert.ok(go('next',roll(3)))
        continue
      }
      if(!daily&&s.pos>=4&&engine.slips&&roll(2)){
        go('mark',0);go('mark',1+roll(2))
        if(roll(4))go('verify')
      }
      if(roll(2))go('hint')
      if(roll(2))go('scan')
      go('buy',roll(12))
      const target=roll(100)<(seed%2?93:53)?0:1
      let index=engine.order(s).indexOf(target)
      if(index===s.removed)index=engine.order(s).indexOf(2)
      assert.ok(go('answer',index))
    }
    if(s.phase==='won'){
      if(!daily)assert.equal(s.paid,3221)
      wins++
    }else losses++
  }
  assert.ok(wins>0&&losses>0)
  console.log(label,{checked,wins,losses})
}
compatibility(H,'current')
for(const file of process.argv.slice(2))compatibility(require(path.resolve(file)),file)

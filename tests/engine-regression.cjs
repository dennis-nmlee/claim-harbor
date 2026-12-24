'use strict'
// Run with node tests/engine-regression.cjs. No external dependencies.
const assert=require('node:assert/strict')
const H=require('../engine.js')
function move(s,action,i){
  assert.ok(H.act(s,action,i),action+' failed at '+s.pos)
  assert.ok(H.valid(JSON.parse(JSON.stringify(s))))
}
function play(s,correct=true){
  move(s,'answer',H.order(s).indexOf(correct?0:1))
  move(s,'next')
}
function until(s,n){
  while(s.pos<n){
    if(s.phase==='break')move(s,'next',1)
    else play(s)
  }
}
function locked(s,i){
  const before=JSON.stringify(s)
  assert.equal(H.canBuy(s,i),false)
  assert.equal(H.act(s,'buy',i),false)
  assert.equal(JSON.stringify(s),before)
}

// Every pattern of first-shift choices reaches the first staffing decision.
// The free-hint and reduced-penalty window closes before the fifth file.
for(let bits=0;bits<16;bits++){
  const game=H.start()
  let correct=0
  for(let i=0;i<4;i++){
    const good=!!(bits&(1<<i)),streak=game.streak
    assert.equal(H.freeHint(game),true)
    move(game,'hint')
    play(game,good)
    const entry=game.history.at(-1)
    assert.equal(entry.trust,good?3:-7)
    assert.equal(entry.points,good?100+10*streak:0)
    if(good)correct++
  }
  assert.equal(game.phase,'break')
  assert.equal(game.trust,42+10*correct)
  move(game,'next',2)
  assert.equal(H.freeHint(game),false)
  const alternate=structuredClone(game)
  move(game,'hint')
  play(game)
  assert.equal(game.history.at(-1).points,70+10*alternate.streak)
  play(alternate,false)
  assert.equal(alternate.history.at(-1).trust,-17)
}
// A saved opening result from the previous edition keeps its original
// score or trust cost. Only new decisions use the introductory rules.
for(const good of [true,false]){
  const old=H.start(42)
  move(old,'hint')
  move(old,'answer',H.order(old).indexOf(good?0:1))
  if(good)old.score=old.history[0].points=70
  else {old.trust=53;old.history[0].trust=-17}
  assert.ok(H.valid(old))
  const resumed=JSON.parse(JSON.stringify(old))
  move(resumed,'next')
  play(resumed,false)
  assert.deepEqual(resumed.history[0],old.history[0])
  assert.equal(resumed.score,old.score)
  assert.equal(resumed.trust,old.trust-7)
}

// Verify a reachable three-upgrade route for every UTC date in ten years.
// Buy two tools before case five. Defer one for a category yet to appear.
for(const d=new Date('2024-01-01');d.getUTCFullYear()<2034;d.setUTCDate(d.getUTCDate()+1)){
  const daily=H.start(Number(d.toISOString().slice(0,10).replaceAll('-','')),true)
  until(daily,4)
  const defer=H.current(daily).cat==='review'?1:2
  for(const i of [0,1,2])if(i!==defer)move(daily,'buy',i)
  assert.equal(daily.owned.length,H.crewTarget(daily)-1)
  play(daily)
  move(daily,'buy',defer)
  assert.equal(daily.owned.length,H.crewTarget(daily))
}
const story=H.start()
until(story,12)
for(const i of [0,1,2])move(story,'buy',i)
assert.equal(story.owned.length,H.crewTarget(story)-1)
move(story,'buy',3)
assert.equal(story.owned.length,H.crewTarget(story))

// Coaching still grants a scan. The follow-on upgrade cannot activate in
// Daily. Old saves with a previously purchased, inactive circle still load.
const late=H.start(20261224,true)
until(late,6)
move(late,'buy',8)
assert.equal(late.focus,2)
assert.ok(late.coins>=70)
assert.ok(H.futureOnly(late,9))
locked(late,9)
const legacy={...late,coins:late.coins-70,used:late.used+70,owned:[8,9]}
assert.ok(H.valid(legacy))
assert.equal(H.valid({...legacy,guard:true}),false)

// A purchase at the break before the final shift still protects exactly
// one miss. A purchase after that break would have no effect.
const shift=H.start()
until(shift,27)
play(shift)
assert.equal(shift.phase,'break')
move(shift,'buy',8)
const last=structuredClone(shift)
move(last,'next',1)
locked(last,9)
assert.ok(H.canBuy(shift,9))
move(shift,'buy',9)
assert.equal(shift.guard,false)
move(shift,'next',1)
assert.equal(shift.guard,true)
play(shift,false)
assert.equal(shift.history.at(-1).trust,-10)
assert.equal(H.valid({...shift,guard:true}),false)
play(shift,false)
assert.equal(shift.history.at(-1).trust,-17)
play(shift)
assert.equal(shift.pos,31)
locked(shift,3) // No integrity cases left.
locked(shift,10) // No time to reach a qualifying streak.
assert.ok(H.canBuy(shift,0)) // The last file is a payment.

// Reject fabricated streaks, scan allowances, shields and document states.
const first=H.start()
play(first)
for(const change of [{streak:39,best:39,guard:true},{streak:39},{best:39},
  {guard:true},{focus:3},{plan:1},{pins:[0]}]){
  assert.equal(H.valid({...first,...change}),false)
}
until(first,3)
play(first)
move(first,'pin',0)
move(first,'pin',1)
move(first,'submit')
assert.equal(H.valid({...first,pins:[1,3]}),false)
move(first,'next',2)
move(first,'scan')

// Both languages name the event that determines eligibility.
const facts=(id,en,zh)=>{
  const pair=H.cases[id-1].facts
  assert.match(pair[0],en)
  assert.match(pair[1],zh)
}
facts(7,/planned specialist visit/,/预约.*专科就诊/)
facts(14,/July 1 visit/,/7 月 1 日的就诊/)
facts(25,/denied after the referral deadline/,/转诊单逾期.*被拒/)
assert.deepEqual([7,14,25].map(i=>H.cases[i-1].paid),[0,120,140])
assert.equal(H.cases.reduce((n,c)=>n+c.paid,0),3221)
console.log('Passed 16 openings, legacy saves, upgrade timing, badge routes, save invariants and bilingual cases.')

'use strict'
// Run with node tests/endings.cjs. All endings use ordinary, legal play.
const assert=require('node:assert/strict')
const H=require('../engine.js')
const roundTrip=s=>JSON.parse(JSON.stringify(s))
function act(s,action,i){
  assert.ok(H.act(s,action,i),action+' failed at case '+(s.pos+1))
  assert.ok(H.valid(roundTrip(s)),'Checkpoint rejected at case '+(s.pos+1))
}
const mixed=[0,1,2,0,1,2,0]
function run({seed=1,daily=false,plans=mixed,solved=0,buy=0,misses=[],failAfter=Infinity,legacy=false}={}){
  let s=H.start(seed,daily)
  if(!daily)s.started=true
  while(s.phase!=='won'&&s.phase!=='lost'){
    assert.equal(H.finale(s),null)
    if(s.phase==='break'){
      const at=H.packetIndex(s)
      if(legacy){
        delete s.started
        delete s.route
        assert.ok(H.valid(s))
      }
      if(at<solved){
        act(s,'pin',0)
        act(s,'pin',1)
        act(s,'submit')
      }
      while(s.owned.length<buy&&H.canBuy(s,s.owned.length))act(s,'buy',s.owned.length)
      act(s,'next',plans[at])
      if(!daily){
        assert.equal(H.path(s).length,at+1)
        assert.equal(H.path(s).at(-1),plans[at])
      }
    }else{
      const wrong=s.pos>=failAfter||misses.includes(s.pos+1)
      act(s,'answer',H.order(s).indexOf(wrong?1:0))
      assert.equal(H.finale(s),null)
      act(s,'next')
    }
    s=roundTrip(s)
  }
  return s
}

const routes={
  apprentice:{failAfter:0},
  relief:{plans:Array(7).fill(2),failAfter:10},
  beacon:{solved:5,misses:[1,2,3]},
  archive:{solved:4,misses:[4,8]},
  community:{plans:[0,0,0,0,1,1,1]},
  academy:{plans:[1,1,1,1,0,2,2],misses:[1,5,9,13,17,21]},
  crew:{plans:[2,2,2,2,1,1,1],buy:4},
  harbor:{}
}
for(const seed of [1,2,37,20261224]){
  for(const [ending,args] of Object.entries(routes)){
    const state=run({seed,...args})
    const saved=roundTrip(state)
    assert.equal(H.finale(state),ending)
    assert.equal(H.finale(saved),ending)
    assert.deepEqual(saved,state)
    assert.equal(H.act(state,'next'),false)
    if(state.phase==='won')assert.equal(state.paid,3221)
    if(seed===1)console.log(ending,state.history.length+' files',state.right+' correct',state.trust+' trust')
  }
}

// Near misses, priority, and the exact early/late loss boundary.
for(const [args,want] of [
  [{...routes.relief,failAfter:9},'apprentice'],
  [{solved:5,misses:[32]},'archive'],
  [{solved:5,misses:[31]},'beacon'],
  [{solved:5,misses:[1,2,3,4]},'archive'],
  [{solved:5,plans:Array(7).fill(0)},'archive'],
  [{solved:4,misses:[4,8,12]},'harbor'],
  [{solved:3},'harbor'],
  [{...routes.community,misses:[30,31,32]},'harbor'],
  [{...routes.academy,misses:[1,5,9,13,17,21,25]},'harbor'],
  [{...routes.crew,buy:3},'harbor'],
  [{...routes.crew,plans:mixed},'harbor']
])assert.equal(H.finale(run(args)),want)
assert.equal(run(routes.relief).history.length,16)
assert.equal(run(routes.apprentice).history.length,7)

// Share prefixes, then resume each of the three choices from an independent
// serialized checkpoint. Each leaf is a complete 32-file perfect campaign.
function sweep(solve,invest){
  const start=H.start(107)
  const seen=new Set(),outcomes={}
  function visit(s,plans){
    assert.equal(s.phase,'play')
    assert.equal(s.pos,4*plans.length)
    for(let i=0;i<4;i++){
      assert.ok(H.act(s,'answer',H.order(s).indexOf(0)))
      assert.ok(H.act(s,'next'))
    }
    assert.ok(H.valid(s))
    assert.deepEqual(H.path(s),plans)
    if(plans.length<7){
      assert.equal(s.phase,'break')
      if(solve){
        act(s,'pin',0)
        act(s,'pin',1)
        act(s,'submit')
      }
      if(invest&&plans.length===2){
        for(const id of [0,1,2,3])act(s,'buy',id)
      }
      for(const id of [0,1,2]){
        const next=roundTrip(s)
        act(next,'next',id)
        visit(next,plans.concat(id))
      }
      return
    }
    const code=plans.join('')
    assert.ok(!seen.has(code))
    seen.add(code)
    assert.equal(s.phase,'won')
    assert.equal(s.history.length,32)
    assert.equal(s.trust,100)
    assert.equal(s.paid,3221)
    assert.equal(s.score,4650)
    const counts=[0,1,2].map(id=>plans.filter(choice=>choice===id).length)
    assert.deepEqual(H.storyStats(s),{plans:counts,packets:solve?7:0,integrity:8})
    assert.equal(s.earned,500+15*counts[1]+(solve?56:0))
    assert.equal(s.used,invest?140:0)
    assert.equal(s.coins,s.earned-s.used)
    const expected=solve?(new Set(plans).size===3?'beacon':'archive'):
      counts[0]>=4?'community':counts[1]>=4?'academy':counts[2]>=4&&invest?'crew':'harbor'
    const actual=H.finale(roundTrip(s))
    assert.equal(actual,expected,code)
    outcomes[actual]=(outcomes[actual]||0)+1
  }
  visit(start,[])
  assert.equal(seen.size,3**7)
  // Each majority appears in 35×8 + 21×4 + 7×2 + 1 orders. Inclusion-
  // exclusion gives 3^7 − 3×2^7 + 3 orders using every priority.
  assert.deepEqual(outcomes,solve?{beacon:1806,archive:381}:
    invest?{community:379,academy:379,crew:379,harbor:1050}:
    {community:379,academy:379,harbor:1429})
  console.log(seen.size+' priority orders',{solve,invest,outcomes})
}
sweep(false,false)
sweep(false,true)
sweep(true,true)

// Pre-story-edition runs can resume without fabricating a missing choice.
const old=run({legacy:true,solved:5})
assert.deepEqual(H.path(old),[-1,-1,-1,-1,-1,2,0])
assert.deepEqual(H.storyStats(old),{plans:[1,0,1],packets:5,integrity:8})
delete old.route
assert.ok(H.valid(old))
assert.deepEqual(H.path(old),[-1,-1,-1,-1,-1,-1,0])
assert.equal(H.finale(old),'archive')
assert.equal('route' in old,false)
const finished=run()
const copy=H.path(finished)
copy[0]=2
assert.deepEqual(finished.route,mixed)
for(const route of [null,{},[],mixed.slice(1),[...mixed,0],[0,-1,0,0,1,1,0],[0,1,2,3,0,1,0],[0,1,2,0,1,2,1]]){
  assert.equal(H.valid({...finished,route}),false)
}
assert.equal(H.valid({...finished,started:1}),false)
for(const failAfter of [0,Infinity]){
  const daily=run({daily:true,failAfter})
  assert.equal(H.finale(daily),null)
  assert.equal('route' in daily,false)
  assert.equal('started' in daily,false)
  assert.deepEqual(H.path(daily),[])
  assert.equal(H.valid({...daily,route:[]}),false)
}
console.log('Passed eight endings, priorities, save and reload, legacy migration and Daily isolation.')

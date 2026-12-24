'use strict'
// node tests/receipts.cjs
// Test the evidence desk without a browser. Check each file against independent
// reference facts, then deal every paper pair through the real rules engine.
const assert=require('node:assert/strict')
const H=require('../engine.js')
const files=require('../cases.js')
const sheets=require('../receipts.js')
const extras=require('../extras.js')
const seeds=[1,2,149,20261224]
const money=s=>s.match(/\$\d+(?:\.\d+)?/g)||[]
const seenQuestions=new Set()
let papers=0,submitted=0,pairs=0,rewards=0,through=0,partial=0,capped=0
assert.equal(files.length,32)
assert.equal(sheets.length,32)
assert.deepEqual(sheets.slice(0,4),[null,null,null,null])
// The question on each claim identifies two sources. Read the localized
// source labels and the actual body of each paper before testing positions.
const facts=[
  [/Itemized bill.*\$320/,/Deductible ledger.*\$20/],
  [/Network roster.*outside/,/Visit record.*routine/],
  [/Specialist note.*Referral mentioned/,/Attachment list.*not attached/],
  [/Clinic invoice.*L8.*P8.*\$220/,/Signed visit note.*L8.*P3/],
  [/Attendance register.*day 30/,/Waiting clause.*day 31/],
  [/Enrollment declaration.*Kora.*before/,/Independent opinion.*\$95.*unrelated/],
  [/Service invoice.*Dec 29.*\$180/,/Closing ledger.*\$65/],
  [/Void register.*L8.*\$220.*P8.*voided/,/Signed correction.*L8.*P3.*\$120/],
  [/Hospital receipt.*extra night.*\$250/,/Review checklist.*missing/],
  [/Expiring certificate.*June 30/,/Renewal endorsement.*July 1/],
  [/Provider alert.*S15.*listed/,/Signed second check.*S15.*\$70.*match/],
  [/Ward ledger 1.*first night.*\$160/,/Ward ledger 2.*second night.*\$60/],
  [/Final invoice.*\$600/,/First payer transfer.*\$450 settled/],
  [/Signed application.*hospital cash/,/Ward certificate.*three nights/],
  [/Final review.*N13.*necessary/,/Itemized receipt.*N13.*\$250.*\$30/],
  [/Current itemization.*E9.*\$90.*F4.*\$40/,/Settlement register.*F4.*\$40/],
  [/Batch comparison.*8 members.*B8.*time/,/Initial review.*unexplained/],
  [/Episode log.*E6.*six days/,/Applied deductible.*E6.*\$50 used/],
  [/Signed final bill.*\$500.*\$100.*\$400/,/Current ledger.*\$40/],
  [/Claim register.*K24.*\$210.*year one/,/Clinic bill.*K24.*Kora.*reason blank/],
  [/Verified referral.*J7.*May 16/,/Specialist register.*J7.*May 18.*\$140/],
  [/Morning register.*V1.*\$60 paid/,/Afternoon register.*V2.*\$75 on hold/],
  [/Payment register.*T11.*Dec 29.*\$180.*\$65/,/Posted adjustment.*T11.*\$90/],
  [/Appeal correction.*K24.*day 1 of year 2/,/Review finding.*K24.*\$210.*linked/],
  [/Ferry log.*all network clinics.*12:00/,/Outside clinic entry.*15:00.*\$200/],
  [/Admission certificate.*N30.*verified/,/Necessity register.*N30.*pending/],
  [/Auditor match.*B8.*\$110.*unique/,/Audit queue.*B8.*seven.*awaiting/],
  [/Signed itemization.*M32.*\$600.*\$50/,/Other plan settlement.*M32.*\$100 paid/]
]
function pair([en,zh]){
  assert.ok(en&&zh&&/\p{Script=Han}/u.test(zh),[en,zh].join('/'))
  for(const s of [en,zh])assert.ok(s.trim()===s&&!/[<>]/.test(s),s)
  assert.deepEqual(money(en),money(zh))
  const ids=s=>s.match(/[A-Z]\d+/g)||[]
  assert.deepEqual(ids(en),ids(zh))
}
const required=[]
const variants=[]
for(let p=4;p<32;p++){
  const {ask,docs,why}=sheets[p]
  pair(ask)
  pair(why)
  assert.ok(!seenQuestions.has(ask[0]))
  seenQuestions.add(ask[0])
  assert.equal(docs.length,p<12?4:p<24?5:6)
  assert.equal(docs.length,H.slipCount(p))
  papers+=docs.length
  const sources=docs.map(([name,body])=>name[0]+' '+body[0])
  required[p]=facts[p-4].map(rx=>{
    const matches=sources.map((s,i)=>rx.test(s)?i:-1).filter(i=>i>=0)
    assert.equal(matches.length,1,'Source mismatch on file '+(p+1)+' for '+rx)
    return matches[0]
  })
  assert.deepEqual(required[p],[0,1])
  variants[p]=new Set()
  for(const lang of [0,1]){
    assert.equal(new Set(docs.map(d=>d[0][lang])).size,docs.length)
    assert.equal(new Set(docs.map(d=>d[1][lang])).size,docs.length)
    assert.ok(!extras.some(x=>x.prompt[lang]===ask[lang]))
    assert.ok(!why[lang].includes(files[p].choices[0][lang]))
  }
  // Currency figures must come from this file or the same member's previous
  // files. Where a total is printed, independently add the two entries.
  const known=new Set()
  for(const c of files.slice(0,p+1).filter(c=>c.avatar===files[p].avatar)){
    for(const v of money(c.facts[0]+' '+c.rule[0]))known.add(v)
  }
  if(p===15||p===25){
    const values=money(files[p].facts[0]).map(x=>Number(x.slice(1)))
    assert.equal(values.length,2)
    known.add('$'+(values[0]+values[1]))
  }
  for(const [source,body] of docs){
    pair(source)
    pair(body)
    assert.ok(source[0].split(' ').length<=4,source[0])
    for(const m of money(body[0]))assert.ok(known.has(m),'Bill '+(p+1)+' unknown amount '+m)
  }
}
function clone(s){return JSON.parse(JSON.stringify(s))}
function apply(s,action,id){
  assert.equal(H.act(s,action,id),true,'Failed '+action+' at file '+(s.pos+1))
  assert.ok(H.valid(clone(s)),'Save rejected after '+action+' at file '+(s.pos+1))
}
function reject(s,action,id){
  const before=clone(s)
  assert.equal(H.act(s,action,id),false)
  assert.deepEqual(s,before)
}
function tryPair(start,a,b){
  const s=clone(start),p=s.pos
  const correct=required[p].every(id=>id===a||id===b)
  const gain=correct?Math.min(2,100-s.trust):0
  apply(s,'mark',a)
  reject(s,'verify')
  apply(s,'mark',b)
  const extra=H.slips(s).find(j=>j!==a&&j!==b)
  reject(s,'mark',extra)
  const saved=clone(s)
  apply(saved,'verify')
  assert.deepEqual(saved.checks[p],{ids:[a,b],correct,gain})
  assert.equal(saved.trust,start.trust+gain)
  for(const metric of ['coins','earned','used','score','paid','right','best'])assert.equal(saved[metric],start[metric])
  assert.equal(saved.marks,undefined)
  const loaded=clone(saved)
  reject(loaded,'verify')
  reject(loaded,'mark',a)
  assert.equal(H.valid({...loaded,marks:[a]}),false)
  const invalid=clone(saved)
  invalid.checks[p].correct=!correct
  assert.equal(H.valid(invalid),false)
  submitted++
  if(correct){
    rewards++
    if(gain===2)through++
    if(gain===1)partial++
    if(gain===0)capped++
  }
}
for(const seed of seeds){
  const s=H.start(seed)
  for(let p=0;p<32;p++){
    assert.equal(s.pos,p)
    reject(s,'verify')
    if(p<4){
      reject(s,'mark',0)
    }else{
      const order=H.slips(s)
      const n=sheets[p].docs.length
      assert.deepEqual(order,H.slips(clone(s)))
      assert.deepEqual(order.slice().sort(),Array.from({length:n},(_,i)=>i))
      variants[p].add(order.join())
      reject(s,'mark',-1)
      reject(s,'mark',n)
      const toggle=clone(s)
      apply(toggle,'mark',0)
      apply(toggle,'mark',0)
      assert.deepEqual(toggle.marks,[])
      assert.equal(H.valid({...s,marks:[0,0]}),false)
      assert.equal(H.valid({...s,marks:[n]}),false)
      for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
        tryPair(s,order[i],order[j])
        tryPair(s,order[j],order[i])
        if(seed===1)pairs++
      }
      // Finish one campaign with all checks, one with none, one with
      // incomplete selections, and one with misses plus one check to reach 99 trust.
      if(seed===1||seed===20261224){
        apply(s,'mark',0)
        apply(s,'mark',seed===1||p===8?1:2)
        apply(s,'verify')
      }else if(seed===149)apply(s,'mark',0)
    }
    apply(s,'answer',H.order(s).indexOf(0))
    assert.equal(s.marks,undefined)
    reject(s,'verify')
    reject(s,'mark',1)
    apply(s,'next')
    if(s.phase==='break')apply(s,'next',1)
  }
  assert.equal(s.phase,'won')
  assert.equal(s.paid,3221)
  assert.equal(s.right,32)
  const daily=H.start(20261224+seed%10,true)
  while(daily.phase!=='won'){
    reject(daily,'mark',0)
    reject(daily,'verify')
    if(daily.phase==='play')apply(daily,'answer',H.order(daily).indexOf(0))
    else apply(daily,'next',1)
  }
}
for(let p=4;p<32;p++)assert.ok(variants[p].size>1)
assert.equal(papers,140)
assert.equal(pairs,288)
assert.equal(submitted,seeds.length*2*pairs)
assert.equal(rewards,seeds.length*2*28)
assert.ok(capped&&through&&partial,'Missing trust boundary')
console.log({claims:28,papers,pairs,seeds:seeds.length,submitted,correct:rewards,fullGain:through,partialGain:partial,capped})

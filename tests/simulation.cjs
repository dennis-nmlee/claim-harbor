'use strict'

// Run with node tests/simulation.cjs. No packages, browser or network needed.
// These are synthetic players with a specified probability of finding the
// correct answer. They measure the rules, not human engagement or expertise.
const assert = require('node:assert/strict')
const H = require('../engine.js')
const { cases, upgrades } = H
const copy = s => JSON.parse(JSON.stringify(s))
const ids = upgrades.map((_, i) => i)
const ended = s => s.phase === 'won' || s.phase === 'lost'
const selected = s => H.order(s).indexOf(0)
const checked = new Set()

function inspect(s) {
  assert.ok(['play', 'result', 'break', 'won', 'lost'].includes(s.phase))
  assert.ok(s.trust >= 0 && s.trust <= 100)
  for (const k of ['right', 'score', 'paid', 'streak', 'coins', 'earned', 'used', 'focus']) {
    assert.ok(Number.isInteger(s[k]) && s[k] >= 0, 'Invalid ' + k + ' = ' + s[k])
  }
  assert.equal(s.coins + s.used, s.earned, 'Coin ledger failed to reconcile')
  assert.ok(s.streak <= s.right && s.right <= s.deck.length)
  assert.equal(new Set(s.owned).size, s.owned.length)
  assert.equal(H.valid(copy(s)), true, 'Save rejected at ' + s.phase)
  assert.deepEqual(copy(s), s, 'Save is not JSON safe')
  checked.add(s.phase)
}

function move(s, action, index) {
  const restored = copy(s)
  assert.equal(H.act(s, action, index), true, 'Unexpectedly refused ' + action)
  assert.equal(H.act(restored, action, index), true)
  assert.deepEqual(s, restored, 'Resumed game diverged on ' + action)
  inspect(s)
}
function refuse(s, action, index) {
  const before = copy(s)
  assert.equal(H.act(s, action, index), false, 'Unexpectedly accepted ' + action + ' ' + index)
  assert.deepEqual(s, before, 'Rejected input changed balances or progression')
}

function content() {
  assert.equal(cases.length, 32)
  // Recompute the published payouts independently from the fictional terms.
  // Four per row, in story order. A review or hold pays nothing immediately.
  const due = [
    Math.min(80, 100), 2 * 60, 0, 0,
    (320 - 20) * 0.8, 150 * 0.6, 0, 0,
    0, 95, Math.min(180, 65), 120,
    0, 160 * 0.75, 70, Math.min(160, 100) + Math.min(60, 100),
    Math.min(300, 600 - 450), 50 * Math.min(3, 2), 250 - 30, 130 - 40,
    0, 180 * 0.75, Math.min(320, (500 - 100 - 40) * 0.8), 0,
    140, 75, Math.min(180 - 65, 90), 210 * 0.8,
    Math.min(200, 175), 0, 110, Math.min(340, (600 - 50 - 100 - 50) * 0.8)
  ]
  assert.deepEqual(cases.map(c => c.paid), due)
  assert.ok(upgrades.length >= 8)
  for (const [i, c] of cases.entries()) {
    assert.ok(Number.isInteger(c.avatar) && c.avatar >= 0 && c.avatar < 12)
    assert.ok(Number.isInteger(c.paid) && c.paid >= 0)
    assert.equal(c.choices.length, 3)
    for (const text of [c.title, c.rule, c.facts, c.hint, c.why, ...c.choices]) {
      assert.equal(text.length, 2)
      assert.ok(/[a-z]/i.test(text[0]) && /[一-龥]/u.test(text[1]), 'Missing translation in case ' + i)
    }
    for (const lang of [0, 1]) {
      if (due[i]) assert.ok(c.choices[0][lang].includes('$' + due[i]), 'Choice and amount differ')
      assert.equal(new Set(c.choices.map(o => o[lang])).size, 3, 'Duplicated choice')
    }
    if (i % 4 === 0) {
      assert.deepEqual(cases.slice(i, i + 4).map(x => x.cat).sort(), ['integrity', 'pay', 'review', 'terms'])
    }
  }
}

function decks() {
  const draws = new Set()
  for (const daily of [false, true]) {
    const slots = [0, 0, 0]
    for (let seed = 1; seed <= 200; seed++) {
      const s = H.start(seed, daily)
      assert.deepEqual(H.start(seed, daily), s)
      assert.equal(s.deck.length, daily ? 8 : 32)
      assert.equal(new Set(s.deck).size, s.deck.length)
      if (daily) draws.add(s.deck.join())
      for (let i = 0; i < s.deck.length; i++) {
        s.pos = i
        assert.deepEqual(H.current(s), cases[s.deck[i]])
        assert.deepEqual(H.order(s).slice().sort(), [0, 1, 2])
        slots[selected(s)]++
      }
    }
    const total = slots.reduce((n, count) => n + count)
    assert.ok(slots.every(x => x / total > 0.25 && x / total < 0.42), 'Answer slot bias')
    console.log(daily ? 'Daily' : 'Story', 'correct slots over 200 seeds', slots)
  }
  assert.ok(draws.size > 175, 'Daily deck variation is low')
}

function course(daily) {
  const s = H.start(20261224, daily)
  inspect(s)
  let paid = 0, breaks = 0, answers = 0
  while (!ended(s)) {
    if (s.phase === 'break') {
      breaks++
      assert.equal(answers, breaks * 4)
      refuse(s, 'answer', 0)
      move(s, 'next')
      continue
    }
    assert.equal(s.phase, 'play')
    assert.equal(s.pos, answers)
    assert.equal(s.hinted, false)
    refuse(s, 'next')
    const before = copy(s)
    const good = selected(s)
    const introductory = !daily && answers < 4
    assert.equal(H.freeHint(s), introductory)
    paid += H.current(s).paid
    // Exercise both wrong choices on separate copies. An incorrect decision
    // affects the operator's record, never the member's corrected payment.
    for (const i of [0, 1, 2].filter(i => i !== good)) {
      const trial = copy(before)
      move(trial, 'answer', i)
      assert.equal(trial.right, before.right)
      assert.equal(trial.streak, 0)
      assert.equal(trial.paid, paid)
      const expectedTrust = Math.max(0, before.trust - (introductory ? 7 : 17))
      assert.equal(trial.trust, expectedTrust)
      assert.equal(trial.history.at(-1).trust, expectedTrust - before.trust)
    }
    const assisted = copy(before)
    move(assisted, 'hint')
    assert.equal(assisted.hinted, true)
    refuse(assisted, 'hint')
    move(assisted, 'answer', good)
    move(s, 'answer', good)
    answers++
    assert.equal(s.score - assisted.score, introductory ? 0 : 30)
    assert.equal(assisted.history.at(-1).hint, true)
    assert.equal(s.phase, 'result')
    assert.equal(s.right, answers)
    assert.equal(s.paid, paid)
    assert.ok(s.score > before.score)
    refuse(s, 'answer', good)
    refuse(s, 'hint')
    refuse(s, 'scan')
    move(s, 'next')
  }
  assert.equal(s.phase, 'won')
  assert.equal(breaks, s.deck.length / 4 - 1)
  assert.equal(answers, s.deck.length)
  refuse(s, 'next')
  refuse(s, 'answer', 0)
  console.log(daily ? 'Daily' : 'Story', 'perfect run', { answers, paid, coins: s.coins, score: s.score })
}

function badInputs() {
  const s = H.start(81)
  for (const bad of [null, {}, false, { ...s, coins: -1 }, { ...s, phase: 'unknown' },
    { ...s, pos: 100 }, { ...s, trust: 150 }, { ...s, deck: [999] }]) {
    assert.equal(H.valid(bad), false)
  }
  refuse(s, 'bogus')
  for (const i of [-1, 0.5, '1', NaN, 999, null, undefined]) {
    refuse(s, 'answer', i)
    refuse(s, 'buy', i)
  }
  refuse(s, 'answer', 3)
  refuse(s, 'buy', upgrades.length)
  move(s, 'answer', selected(s))
  for (const key of ['score', 'right', 'paid', 'used', 'coins']) {
    assert.equal(H.valid({ ...s, [key]: s[key] + 1 }), false)
  }
  for (const key of ['coins', 'trust', 'points', 'hint', 'scan', 'id', 'choice', 'correct']) {
    const bad = copy(s)
    bad.history[0][key] = 'corrupt'
    assert.equal(H.valid(bad), false)
  }
}

function missAll(daily) {
  const s = H.start(172, daily)
  let decisions = 0
  while (!ended(s)) {
    if (s.phase === 'play') {
      move(s, 'answer', (selected(s) + 1) % 3)
      decisions++
      assert.ok(decisions <= s.deck.length)
    } else move(s, 'next')
  }
  assert.equal(s.phase, 'lost')
  // An all-miss Story reaches the first shift choice at 42 trust. The
  // default outreach plan restores 6, then three regular misses end it.
  assert.equal(decisions, daily ? 2 : 7)
  assert.deepEqual(s.history.map(x => x.trust),
    daily ? [-17, -15] : [-7, -7, -7, -7, -17, -17, -14])
  assert.equal(s.right, 0)
  assert.equal(s.trust, 0)
  refuse(s, 'next')
  refuse(s, 'answer', 0)
  refuse(s, 'buy', 0)
}

function shop(s, priority, test = false, bank = false) {
  for (const i of priority) {
    if (s.owned.includes(i)) continue
    if (H.price(s, i) > s.coins) {
      if (bank) break
      continue
    }
    const before = s.coins
    const cost = H.price(s, i)
    if (!H.act(s, 'buy', i)) continue
    if (test) {
      assert.ok(cost > 0)
      assert.ok(s.owned.includes(i))
      assert.equal(s.coins, before - cost)
      refuse(s, 'buy', i)
      inspect(s)
    }
  }
}

function coverage() {
  const owned = new Set()
  for (const i of ids) {
    const priority = [upgrades[i].need, i].filter(k => k >= 0)
    const s = H.start(917 + i)
    while (!ended(s)) {
      if (s.phase === 'play' || s.phase === 'break') shop(s, priority, true)
      if (s.phase === 'play') move(s, 'answer', selected(s))
      else move(s, 'next')
    }
    assert.equal(s.phase, 'won')
    for (const key of s.owned) owned.add(key)
  }
  assert.deepEqual(owned, new Set(ids), 'Unreachable upgrade')
  console.log(owned.size + ' upgrades bought across different purchase orders')
}

function shift(s, mistakes = 0) {
  for (let i = 0; i < 4; i++) {
    move(s, 'answer', (selected(s) + Number(i < mistakes)) % 3)
    move(s, 'next')
  }
  assert.equal(s.phase, 'break')
}

function plansAndScan() {
  const s = H.start(157)
  refuse(s, 'buy', 0) // insufficient coins
  move(s, 'scan')
  assert.equal(s.focus, 0)
  assert.ok(s.removed >= 0 && s.removed !== selected(s))
  refuse(s, 'scan')
  refuse(s, 'answer', s.removed)
  shift(s)
  assert.equal(s.coins, 10 + 10 + 10 + 13 + 13 + 10)
  assert.equal(s.score, 100 + 110 + 120 + 130)
  assert.equal(s.trust, 70 + 4 * 3)
  refuse(s, 'next', 3)
  for (const plan of [0, 1, 2]) {
    const run = copy(s)
    move(run, 'next', plan)
    assert.equal(run.focus, plan === 2 ? 2 : 1)
    assert.equal(run.trust, s.trust + (plan === 0 ? 6 : 0))
    move(run, 'scan')
    move(run, 'answer', selected(run))
    move(run, 'next')
    if (plan === 2) move(run, 'scan')
    else refuse(run, 'scan')
  }
  for (const misses of [0, 1, 2]) {
    const run = copy(s)
    move(run, 'next', 1)
    shift(run, misses)
    assert.equal(run.bonus, [25, 15, 0][misses])
  }
}

function effects() {
  // Save up three shifts, with two misses to leave room for trust recovery.
  const base = H.start(92)
  for (let day = 0; day < 3; day++) {
    if (day > 0) move(base, 'next', 1)
    shift(base, day === 2 ? 2 : 0)
  }
  for (const i of ids) {
    const s = copy(base)
    if (upgrades[i].need >= 0) {
      refuse(s, 'buy', i)
      move(s, 'buy', upgrades[i].need)
    }
    move(s, 'buy', i)
    move(s, 'next', 1)
    if (i === 8 || i === 9) assert.equal(s.focus, 2)
    if (i === 9) {
      const probe = copy(s)
      for (const change of [-10, -17]) {
        move(probe, 'answer', (selected(probe) + 1) % 3)
        assert.equal(probe.history.at(-1).trust, change)
        move(probe, 'next')
      }
    }
    for (let k = 0; k < 4; k++) {
      const cat = H.current(s).cat
      const scan = copy(s)
      move(scan, 'scan')
      const free = { pay: 0, terms: 5, integrity: 3, review: 7 }
      assert.equal(scan.focus, s.focus - Number(!s.owned.includes(free[cat])))
      assert.notEqual(scan.removed, selected(s))
      if (cat === 'review' && i === 2) {
        const miss = copy(s)
        move(miss, 'answer', (selected(miss) + 1) % 3)
        assert.equal(miss.history.at(-1).trust, -9)
      }
      const assisted = copy(s)
      move(assisted, 'hint')
      move(assisted, 'answer', selected(assisted))
      move(s, 'answer', selected(s))
      const log = s.history.at(-1)
      const keepsScore = i === 5 || (i === 1 && cat === 'terms')
      assert.equal(s.score - assisted.score, keepsScore ? 0 : 30)
      if (i === 1 && cat === 'terms') assert.equal(log.trust, 5)
      if (i === 7 && cat === 'integrity') assert.equal(log.trust, 8)
      if (i === 10) assert.equal(log.coins, 16)
      const extra = (i === 4 && ['pay','integrity'].includes(cat) ? 45 : 0) +
        (i === 11 && s.streak >= 4 ? 85 : 0)
      assert.equal(log.points, Math.min(150, 100 + 10 * (s.streak - 1)) + extra)
      move(s, 'next')
    }
    if (i === 6) assert.equal(s.healed, 7)
  }
}

// Equal seeds receive identical draws at each position, regardless of buying
// strategy. Players are modelled with a fixed accuracy, not a time budget.
function draws(seed) {
  let x = Math.imul(seed, 0x9E3779B1) >>> 0
  return () => (x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296
}

function bot(seed, accuracy, { priority, bank, plan }, daily) {
  const roll = draws(seed)
  const s = H.start(seed, daily)
  let n = 0
  while (!ended(s)) {
    if (s.phase === 'play' || s.phase === 'break') shop(s, priority, false, bank)
    if (s.phase === 'play') {
      const wrong = roll() >= accuracy
      const offset = roll() < 0.5 ? 1 : 2
      const chosen = (selected(s) + (wrong ? offset : 0)) % 3
      assert.ok(H.act(s, 'answer', chosen))
      assert.ok(++n <= s.deck.length)
      assert.equal(s.coins + s.used, s.earned)
    } else assert.ok(H.act(s, 'next', plan))
  }
  return { win: Number(s.phase === 'won'), n, score: s.score, bought: s.owned.length }
}

function balance() {
  const runs = 1000
  // The first three strategies use the trust recovery plan and either
  // decline investments or shop for whatever is affordable. The other
  // two save for a specific order of trust or streak upgrades. The score
  // strategy opts for conditional shift bonuses instead of trust recovery.
  const strategies = {
    save: { priority: [] },
    forward: { priority: ids },
    reverse: { priority: ids.slice().reverse() },
    trust: { priority: [2,6,8,9,1,3,7], bank: true },
    score: { priority: [10,11,0,4,1,5,3,7,2,6,8,9], bank: true, plan: 1 }
  }
  const rows = []
  for (const daily of [false, true]) {
    for (const accuracy of [1/3, 0.5, 0.75, 0.9, 1]) {
      for (const [strategy, policy] of Object.entries(strategies)) {
        const games = Array.from({ length: runs }, (_, i) => bot(i+1, accuracy, policy, daily))
        const avg = k => games.reduce((sum, g) => sum + g[k], 0) / runs
        if (accuracy === 1) assert.equal(avg('win'), 1)
        if (accuracy === 1/3 && (!daily || strategy === 'save')) assert.ok(avg('win') < 0.05)
        if (accuracy === 0.5) assert.ok(avg('win') < 0.5)
        if (accuracy === 0.75 && strategy === 'save') assert.ok(avg('win') > 0.7)
        rows.push({ mode: daily ? 'daily' : 'story', accuracy: Math.round(accuracy*100) + '%', strategy,
          won: (100 * avg('win')).toFixed(1) + '%', decisions: +avg('n').toFixed(2),
          upgrades: +avg('bought').toFixed(2), score: Math.round(avg('score')) })
      }
    }
  }
  console.table(rows)
  console.log(runs * rows.length + ' simulated campaigns')
}

content()
decks()
badInputs()
for (const daily of [false, true]) {
  course(daily)
  missAll(daily)
}
coverage()
plansAndScan()
effects()
assert.deepEqual(checked, new Set(['play', 'break', 'result', 'won', 'lost']))
balance()

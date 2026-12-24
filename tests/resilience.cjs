'use strict'
// Save conflicts, clock changes, recovery and delivery faults. Run with
// node tests/resilience.cjs. Only the disposable loopback origin is used.
const assert = require('node:assert/strict')
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const { chromium, webkit } = require('playwright')
const H = require('../engine.js')

const root = path.resolve(__dirname, '..')
const mime = { js: 'text/javascript', css: 'text/css', html: 'text/html',
  svg: 'image/svg+xml', webp: 'image/webp', wav: 'audio/wav', woff: 'font/woff' }
const server = http.createServer((request, response) => {
  const relative = new URL(request.url, 'http://localhost').pathname.slice(1) || 'index.html'
  if (!/^(assets\/)?[a-z0-9-]+\.(js|css|html|svg|webp|wav|woff)$/.test(relative)) {
    return response.writeHead(404).end()
  }
  fs.readFile(path.join(root, relative), (err, body) => {
    if (err) return response.writeHead(404).end()
    response.writeHead(200, {
      'Content-Type': mime[relative.split('.').pop()], 'Cache-Control': 'no-store'
    })
    response.end(body)
  })
})

const before = new Date('2026-12-24T23:59:00Z')
const after = new Date('2026-12-25T00:00:05Z')
const state = p => p.evaluate(() => s)
const stored = (p, key = 'story') => p.evaluate(k => JSON.parse(localStorage.getItem('harbor-' + k)), key)
const dialogButton = (p, action) => p.locator('dialog[open] [data-a="' + action + '"]')
async function press(p, action) {
  // Background WebKit pages can pause animation frames and input hit testing.
  if (p.context().pages().length > 1) await p.bringToFront()
  await p.locator('dialog[open] [data-a="' + action +
    '"],body:not(:has(dialog[open])) #app [data-a="' + action + '"]').first().click()
  // The driver can return before the click's cross-tab write acquires its lock.
  await p.evaluate(() => navigator.locks?.request('claim-harbor-save', () => {}))
  // A deliberate next choice must be outside the 320 ms double-tap guard.
  if (action === 'begin' || action.startsWith('next')) await p.waitForTimeout(335)
}
async function startDaily(p) {
  // New Story runs keep the Daily shortcut in settings until the full dock
  // appears. Follow the same route a player sees on this particular file.
  if (!await p.locator('#app [data-a=daily]:visible').count()) {
    await press(p, 'settings')
    if (!await dialogButton(p, 'daily').count()) {
      await press(p, 'home')
    }
  }
  await press(p, 'daily')
  await press(p, 'switch')
}
async function restart(p) {
  await press(p, 'reset')
  await press(p, 'confirm')
  if (!(await state(p)).daily) await press(p, 'begin')
}
async function answer(p, correct = true) {
  const slot = H.order(await state(p)).indexOf(correct ? 0 : 1)
  await press(p, 'answer:' + slot)
  await p.locator('main .outcome').waitFor()
}
async function finish(p, count, correct = true) {
  for (let i = 0; i < count; i++) {
    if ((await state(p)).phase === 'break') await press(p, 'next:0')
    await answer(p, correct)
    await press(p, 'next')
  }
}
async function open(ctx) {
  const p = await ctx.newPage()
  await p.clock.setFixedTime(before)
  await p.goto('http://127.0.0.1:' + server.address().port + '/')
  if (await p.locator('[data-a=begin]').isVisible()) await press(p, 'begin')
  await p.locator('.answer').first().waitFor()
  return p
}
async function attemptStale(p, action) {
  // A tab can receive a storage event and block input even before the next press.
  await p.evaluate(a => {
    if (!document.querySelector('dialog[open] [data-a=sync]')) {
      document.querySelector('[data-a="' + a + '"]').click()
    }
  }, action)
  await dialogButton(p, 'sync').waitFor()
}

async function conflicts(ctx) {
  const a = await open(ctx), b = await open(ctx)
  await finish(a, 4)
  await press(a, 'next:1')
  await press(a, 'upgrades')
  await press(a, 'buy:0')
  await press(a, 'close')
  const good = await state(a)
  assert.deepEqual([good.history.length, good.score, good.owned], [4, 460, [0]])
  await attemptStale(b, 'hint')
  await b.keyboard.press('Escape')
  assert.ok(await dialogButton(b, 'sync').isVisible(), 'A conflict needs explicit resolution')
  assert.deepEqual(await stored(b), good)
  await press(b, 'sync')
  assert.deepEqual(await state(b), good)
  await a.reload()
  assert.deepEqual(await state(a), good)

  // Reverse the writing order, including a confirmation left open in A.
  await press(a, 'settings')
  await press(a, 'reset')
  await press(b, 'scan')
  const scanned = await state(b)
  assert.notEqual(scanned.removed, -1)
  await attemptStale(a, 'confirm')
  assert.deepEqual(await stored(a), scanned)
  await press(a, 'sync')
  await press(a, 'settings')
  await restart(a)
  const fresh = await state(a)
  assert.equal(fresh.history.length, 0)
  assert.deepEqual(fresh.owned, [])
  await attemptStale(b, 'hint')
  await press(b, 'sync')
  assert.deepEqual(await state(b), fresh)
  await startDaily(b)
  await finish(b, 1)
  const daily = await state(b)
  await finish(a, 1)
  assert.deepEqual(await stored(a, 'daily'), daily)
  await press(b, 'story')
  await press(b, 'switch')
  assert.deepEqual(await state(b), await state(a))
}

async function competing(ctx) {
  const pages = [await open(ctx), await open(ctx)]
  // Fire competing DOM events directly, avoiding the click driver's focus delay.
  await Promise.all(pages.map((p, index) => p.evaluate(i => {
    document.querySelectorAll('.answer')[i].click()
  }, index)))
  await Promise.any(pages.map(p => dialogButton(p, 'sync').waitFor()))
  const latest = await stored(pages[0])
  assert.equal(latest.history.length, 1)
  assert.equal(latest.phase, 'result')
  assert.ok(H.valid(latest))
  for (const p of pages) {
    if (await dialogButton(p, 'sync').isVisible()) await press(p, 'sync')
    assert.deepEqual(await state(p), latest)
    await p.reload()
    assert.deepEqual(await state(p), latest)
  }
}

async function midnight(ctx, phase) {
  const p = await open(ctx)
  await finish(p, 1)
  const story = await state(p)
  await startDaily(p)
  if (phase === 'result') await answer(p)
  else await finish(p, phase === 'break' ? 4 : 1)
  const previous = await state(p)
  assert.equal(previous.phase, phase)
  assert.equal(previous.seed, 20261224)
  await p.clock.setFixedTime(after)
  if (phase === 'result') {
    // No focus change. The next decision itself must detect midnight.
    await p.evaluate(() => document.querySelector('[data-a=next]').click())
  } else {
    await p.evaluate(() => window.dispatchEvent(new Event('focus')))
  }
  await dialogButton(p, 'rollover').waitFor()
  assert.deepEqual(await stored(p, 'daily'), previous)
  if (phase === 'break') {
    await press(p, 'toStory')
    assert.deepEqual(await state(p), story)
    await startDaily(p)
  } else {
    await press(p, 'rollover')
  }
  const fresh = await state(p)
  assert.deepEqual([fresh.daily, fresh.seed, fresh.history.length], [true, 20261225, 0])
  await finish(p, 1)
  const next = await state(p)
  await p.reload()
  assert.deepEqual(await state(p), next)
  assert.deepEqual(await stored(p, 'daily'), next)
  assert.deepEqual(await stored(p), story)
  await press(p, 'daily')
  const body = await p.locator('dialog').innerText()
  assert.match(body, /2026-12-25/)
  assert.match(body, /1\s*\/\s*8/)
}

async function expiredTab(ctx) {
  const a = await open(ctx)
  await startDaily(a)
  await finish(a, 2)
  const b = await open(ctx)
  assert.equal((await state(b)).seed, 20261224)
  await a.clock.setFixedTime(after)
  await a.evaluate(() => window.dispatchEvent(new Event('focus')))
  await press(a, 'rollover')
  await finish(a, 1)
  const today = await state(a)
  await b.evaluate(() => window.dispatchEvent(new Event('focus')))
  await press(b, 'rollover')
  assert.deepEqual(await state(b), today)
  assert.deepEqual(await stored(a, 'daily'), today)
}

async function dailyRecords(ctx) {
  const p = await open(ctx)
  await startDaily(p)
  await finish(p, 8)
  const won = await state(p)
  assert.deepEqual([won.phase, won.score], ['won', 1050])
  await p.clock.setFixedTime(after)
  await p.evaluate(() => window.dispatchEvent(new Event('focus')))
  await press(p, 'rollover')
  await finish(p, 2, false)
  assert.equal((await state(p)).phase, 'lost')
  const record = () => p.locator('main .summary p').filter({ hasText: /best winning score/i }).innerText()
  assert.match(await record(), /—/)
  // An assisted replay scores less. The current day's highest score must survive.
  await restart(p)
  await finish(p, 8)
  await restart(p)
  await press(p, 'hint')
  await finish(p, 8)
  assert.equal((await state(p)).score, 1020)
  await p.reload()
  assert.match(await record(), /1,?050/)
  const best = await stored(p, 'daily-best')
  assert.deepEqual([best.seed, best.score], [20261225, 1050])
}

async function recovery(ctx) {
  const p = await open(ctx)
  await finish(p, 2)
  await press(p, 'hint')
  const backup = await stored(p, 'story-backup')
  assert.ok(H.valid(backup) && backup.history.length > 0, 'Backup must contain playable progress')
  const corrupt = { ...await state(p), streak: 39, best: 39, guard: true }
  assert.equal(H.valid(corrupt), false)
  await p.evaluate(bad => localStorage.setItem('harbor-story', JSON.stringify(bad)), corrupt)
  await p.reload()
  assert.deepEqual(await state(p), backup)
  await finish(p, 1, false)
  const recovered = await state(p)
  assert.equal(recovered.history.at(-1).trust, -7)
  await p.reload()
  assert.deepEqual(await state(p), recovered)
}

// Recreate a pre-Story save. Older clients persisted only the latest plan.
async function resumeLegacy(ctx) {
  const p = await open(ctx)
  await finish(p, 9)
  const legacy = await state(p)
  delete legacy.route
  delete legacy.started
  await p.evaluate(saved => localStorage.setItem('harbor-story', JSON.stringify(saved)), legacy)
  await p.reload()
  await p.locator('main .answer').first().waitFor()
  const resumed = await state(p)
  assert.deepEqual(resumed.history, legacy.history)
  assert.deepEqual(H.path(resumed), [-1, 0])
  await finish(p, 3)
  await press(p, 'next:2')
  await p.reload()
  const latest = await state(p)
  assert.equal(latest.pos, 12)
  assert.deepEqual(latest.route, [-1, 0, 2])
  assert.equal(H.valid(latest), true)
  assert.deepEqual(latest, await stored(p))
}

async function faults(ctx) {
  const initial = await open(ctx)
  await finish(initial, 4)
  const checkpoint = await state(initial)
  assert.equal(checkpoint.phase, 'break')
  const storageState = await ctx.storageState()
  const files = ['icons.js', 'art.js', 'cases.js', 'engine.js', 'game.js', 'extras.js', 'story.js',
    'style.css', 'story.css', 'assets/faces.webp', 'assets/harbor.webp', 'assets/scenes.webp', 'assets/stamp.wav',
    'cinema.js', 'plot.js', 'receipts.js', 'desk.js', 'desk.css', 'assets/credits.webp',
    ...Array.from({ length: 8 }, (_, index) => 'assets/day' + (index + 1) + '.webp')]
  for (const file of files) {
    // A sheet must actually be in use. Build legal first-file checkpoints for
    // each shift, and a terminal save for artwork used only at the ending.
    const day = file.match(/^assets\/day([1-8])\.webp$/)
    const credits = file === 'assets/credits.webp'
    const scene = day || credits || ['receipts.js', 'cinema.js', 'desk.css'].includes(file)
    const snapshot = scene ? { ...H.start(1), started: true } : checkpoint
    if (scene) {
      const count = credits ? 32 : day ? (Number(day[1]) - 1) * 4 : 4
      for (let j = 0; j < count; j++) {
        assert.ok(H.act(snapshot, 'answer', H.order(snapshot).indexOf(0)))
        assert.ok(H.act(snapshot, 'next'))
        if (snapshot.phase === 'break') assert.ok(H.act(snapshot, 'next', 1))
      }
      assert.ok(H.valid(snapshot))
    }
    const saved = structuredClone(storageState)
    const primary = saved.origins[0].localStorage.find(x => x.name === 'harbor-story')
    primary.value = JSON.stringify(snapshot)
    // Every failure starts from a real checkpoint and a cold browser cache.
    const isolated = await ctx.browser().newContext({ storageState: saved, locale: 'en-US',
      reducedMotion: 'reduce', viewport: initial.viewportSize() })
    isolated.setDefaultTimeout(12000)
    try { await dropAsset(isolated, initial.url(), snapshot, file) }
    finally { await isolated.close() }
  }
  console.log('Recovered', files.length, 'missing resources')
}

async function dropAsset(ctx, url, checkpoint, file) {
  const p = await ctx.newPage()
  const errors = []
  p.on('pageerror', e => errors.push(e.message))
  let failed = false, restored = false
  await p.route('**/*', route => {
    // The original scene sheet is used if the new layout failed to load.
    if (!restored && file === 'assets/scenes.webp' && new URL(route.request().url()).pathname === '/desk.css') return route.abort()
    if (!restored && new URL(route.request().url()).pathname.slice(1) === file) {
      failed = true
      return route.abort()
    }
    return route.continue()
  })
  const retry = p.locator('#retry:visible, [data-a=retry]:visible').first()
  const view = checkpoint.phase === 'play' ? 'main .answer' : 'main .summary'
  await p.goto(url)
  if (file.endsWith('.js') && !['extras.js', 'cinema.js', 'receipts.js', 'plot.js'].includes(file)) {
    await p.locator('#recovery').waitFor()
    assert.ok(await p.locator('#retry').isVisible(), file)
  } else if (file === 'extras.js' && !await retry.isVisible()) {
    await press(p, 'extra')
    await retry.waitFor()
  } else if (!await retry.isVisible()) {
    assert.ok(await p.locator(view).first().isVisible(), file)
    if (file === 'assets/stamp.wav') {
      await press(p, 'settings')
      await press(p, 'sound')
      await p.waitForFunction(() => !sound && /unavailable|failed|unable|could not/i.test(document.body.textContent))
    }
  }
  if (file === 'assets/faces.webp' && !failed) {
    // The shift summary is portrait-free. Request the queue to exercise the atlas.
    const request = p.waitForRequest(r => new URL(r.url()).pathname === '/' + file)
    await press(p, 'queue')
    await request
  }
  assert.ok(failed, 'The browser must actually request ' + file)
  assert.deepEqual(await stored(p), checkpoint, file)
  restored = true
  if (await retry.isVisible()) {
    await Promise.all([p.waitForEvent('load'), retry.click()])
  } else {
    await p.reload()
  }
  await p.locator(view).first().waitFor()
  assert.deepEqual(await state(p), checkpoint, file)
  if (file === 'extras.js') {
    await press(p, 'extra')
    assert.equal(await p.locator('.evidence').count(), 4)
  }
  assert.deepEqual(errors, [], file)
}

async function main() {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const executablePath = process.env.CHROMIUM || (fs.existsSync(chromium.executablePath())
    ? undefined : fs.existsSync('/tmp/chromium') ? '/tmp/chromium' : undefined)
  const apple = process.env.BROWSER === 'webkit'
  const browser = apple ? await webkit.launch({ executablePath: webkit.executablePath(), headless: true })
    : await chromium.launch({ executablePath, headless: true })
  try {
    console.log(apple ? 'WebKit' : 'Chromium', browser.version())
    const checks = [
      ['CH-01 conflict in either order, reset, separate modes', conflicts],
      ['CH-01 simultaneous decisions', competing],
      ...['play', 'result', 'break'].map(phase => ['CH-04 rollover during ' + phase, ctx => midnight(ctx, phase)]),
      ['CH-04 expired tab resumes current progress', expiredTab],
      ['CH-05 date-scoped Daily best', dailyRecords],
      ['CH-13 corrupt primary and valid backup', recovery],
      ['Story migration preserves known choices and history', resumeLegacy],
      ['CH-09 resource failures and recovery', faults]
    ]
    const failed = []
    for (const [label, check] of checks) {
      const ctx = await browser.newContext({ locale: 'en-US', reducedMotion: 'reduce', viewport: { width: 390, height: 844 } })
      ctx.setDefaultTimeout(12000)
      const errors = []
      ctx.on('page', p => p.on('pageerror', e => errors.push(e.message)))
      try {
        await check(ctx)
        assert.deepEqual(errors, [])
        console.log('PASS', label)
      } catch (e) {
        failed.push(label)
        console.error('FAIL', label, errors, e)
      } finally {
        await ctx.close()
      }
    }
    assert.deepEqual(failed, [])
  } finally { await browser.close() }
}
main().catch(e => { console.error(e); process.exitCode = 1 }).finally(() => server.close())

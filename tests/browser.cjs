'use strict'

/**
 * End-to-end tests, from the same files shipped to players.
 * Requires Node, Playwright and Chromium. Run with node tests/browser.cjs.
 * Optionally set CHROMIUM to a compatible executable.
 */
const assert = require('node:assert/strict')
const { existsSync } = require('node:fs')
const { resolve } = require('node:path')
const { pathToFileURL } = require('node:url')
const { chromium } = require('playwright')
const H = require('../engine.js')
const url = pathToFileURL(resolve(__dirname, '../index.html')).href
const executablePath = process.env.CHROMIUM || (existsSync(chromium.executablePath())
  ? undefined : existsSync('/tmp/chromium') ? '/tmp/chromium' : undefined)
const errors = []
const actions = new Set()
let taps = 0, clicks = 0, layouts = 0

async function session(browser, width, height, locale, blocked = false) {
  const touch = width < 700
  const context = await browser.newContext({
    viewport: { width, height }, isMobile: touch, hasTouch: touch, locale, reducedMotion: 'reduce'
  })
  await context.route(/^https?:/, route => {
    errors.push('Unexpected request: ' + route.request().url())
    return route.abort()
  })
  if (blocked) {
    await context.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() { throw new DOMException('Storage unavailable', 'SecurityError') }
      })
    })
  }
  const page = await context.newPage()
  page.setDefaultTimeout(9000)
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('requestfailed', r => errors.push(r.url() + ': ' + r.failure()?.errorText))
  await page.goto(url)
  assert.deepEqual(errors, [])
  const state = () => page.evaluate(() => s)
  const localeIndex = async () => (await page.locator('html').getAttribute('lang')) === 'zh-CN' ? 1 : 0
  const dialog = page.locator('dialog[open]')
  const scope = async () => await dialog.count() ? dialog : page
  const find = async a => (await scope()).locator('[data-a="' + a + '"]:visible').first()
  async function press(a) {
    const button = await find(a)
    if (touch) { await button.tap(); taps++ }
    else { await button.click(); clicks++ }
    // Wait for this input to release its cross-tab lock before inspecting the save.
    await page.evaluate(() => navigator.locks?.request('claim-harbor-save', () => {}))
    if (a === 'begin' || a.startsWith('next')) await page.waitForTimeout(335) // intentional next decision
    actions.add(a.split(':')[0])
    assert.deepEqual(errors, [])
  }
  async function close() {
    if (await dialog.count()) await press('close')
    assert.equal(await dialog.count(), 0)
  }
  async function layout(where) {
    const issues = await page.evaluate(async () => {
      await document.fonts.ready
      const root = document.querySelector('dialog[open]') || document.body
      const problems = [], w = document.documentElement.clientWidth
      if (document.documentElement.scrollWidth > w + 1) problems.push('Page wider than ' + w)
      if (root.scrollWidth > root.clientWidth + 1) problems.push('Container scrolls horizontally')
      for (const el of root.querySelectorAll('button')) {
        const rect = el.getBoundingClientRect()
        if (!rect.width || !rect.height) continue
        const action = el.dataset.a
        if (!el.innerText.trim() && !el.getAttribute('aria-label')) problems.push('Name missing: ' + action)
        if (rect.left < -1 || rect.right > w + 1) problems.push('Outside viewport: ' + action)
        if (el.scrollWidth > el.clientWidth + 2) problems.push('Button overflow: ' + action)
        if (el.matches('.answer,.perk,.primary') && rect.height < 44) problems.push('Target under 44px: ' + action)
      }
      const ids = [...document.querySelectorAll('[id]')].map(e => e.id)
      if (new Set(ids).size !== ids.length) problems.push('Duplicate element ID')
      return problems
    })
    layouts++
    const view = page.viewportSize()
    assert.deepEqual(issues, [], [view.width, view.height, where, ...issues].join(' '))
  }
  async function panel(a) {
    await press(a)
    assert.equal(await dialog.count(), 1, 'Expected dialog for ' + a)
    assert.ok((await dialog.locator('#modalName').innerText()).trim())
    assert.ok(await dialog.evaluate(el => el.contains(document.activeElement)))
    await layout(a)
  }
  // Take every gameplay action via UI. Check engine parity and the persisted snapshot.
  async function act(a) {
    const before = await state()
    const [verb, n] = a.split(':')
    assert.equal(H.act(before, verb, n === undefined ? undefined : Number(n)), true, a)
    await press(a)
    assert.deepEqual(await state(), before, 'UI diverged from rules: ' + a)
    if (!blocked) {
      const storage = await page.evaluate(() => JSON.parse(localStorage.getItem('harbor-' + mode)))
      assert.deepEqual(storage, before, 'Missing autosave: ' + a)
    }
    return before
  }
  async function reload() {
    const before = await state(), language = await localeIndex()
    await page.reload()
    assert.deepEqual(await state(), before, 'State changed on reload')
    assert.equal(await localeIndex(), language)
  }
  async function begin() {
    await layout('story opening')
    assert.ok(await (await find('begin')).isVisible())
    assert.equal(await page.locator('.answer:visible').count(), 0)
    await press('begin')
    await page.locator('main .answer').first().waitFor()
    const initial = await state()
    assert.equal(initial.started, true)
    assert.equal(initial.history.length, 0)
    assert.deepEqual(initial.route, [])
    if (!blocked) {
      await reload()
      assert.equal(await page.locator('main .answer:visible').count(), 3, 'First claim resumes')
    }
  }
  async function claim(correct = true) {
    const data = await state(), c = H.current(data), lang = await localeIndex()
    assert.equal(data.phase, 'play')
    assert.equal(await page.locator('main .facts p').textContent(), c.facts[lang])
    assert.equal(await page.locator('main .rule p').textContent(), c.rule[lang])
    const options = H.order(data)
    assert.deepEqual(await page.locator('main .answer span').allTextContents(), options.map(i => c.choices[i][lang]))
    await layout('case ' + (data.deck[data.pos] + 1))
    const index = options.findIndex((v, i) => (v === 0) === correct && i !== data.removed)
    const result = await act('answer:' + index)
    assert.equal(result.phase, 'result')
    assert.equal(result.history.at(-1).correct, correct)
    assert.equal(result.paid, data.paid + c.paid)
    assert.equal(await page.locator('main .outcome strong').textContent(), c.choices[0][lang])
    assert.ok((await page.locator('main .outcome').textContent()).includes(c.why[lang]))
    await layout('result ' + (data.deck[data.pos] + 1))
  }
  // Use the player-facing preference for the full-control matrix, including
  // first-file Scan, the expanded shop and blocked-storage sessions.
  await begin()
  assert.equal(await page.locator('[data-a="scan"]:visible').count(), 0)
  assert.equal(await page.locator('[data-a="upgrades"]:visible').count(), 0)
  const beforeAdvanced = await state()
  await panel('settings')
  await press('advanced')
  await close()
  assert.ok(await (await find('scan')).isVisible())
  assert.ok(await (await find('upgrades')).isVisible())
  assert.deepEqual(await state(), beforeAdvanced)
  if (!blocked) {
    await reload()
    assert.ok(await (await find('scan')).isVisible(), 'Expanded tools should survive a reload')
  }
  return { page, context, state, localeIndex, press, dialog, panel, close, act, claim, reload, layout, find, begin }
}

const purchased = new Set()

async function campaign(ui, priorities) {
  const { state, act, claim, layout, panel, close, reload } = ui
  const queue = [...priorities]
  for (let i = 0; i < 32; i++) {
    const current = await state()
    assert.equal(current.pos, i)
    if (queue.length && current.coins >= H.price(current, queue[0])) {
      const id = queue.shift()
      await panel('upgrades')
      await act('buy:' + id)
      purchased.add(id)
      await close()
      if (purchased.size === 1) await reload()
    }
    if (i === 31) {
      // The four-digit score and full trust display stress header breakpoints.
      const original = ui.page.viewportSize()
      for (const width of [320, 375, 440, 441, 768, 781, 800, 850, 851, 1020, 1021, 1366]) {
        await ui.page.setViewportSize({ width, height: width < 500 ? 640 : 768 })
        await layout('last file')
      }
      await ui.page.setViewportSize(original)
    }
    await claim()
    if (i === 0) {
      await reload()
      await panel('record:0')
      assert.ok((await ui.dialog.textContent()).includes(H.cases[0].why[await ui.localeIndex()]))
      await close()
    }
    const after = await act('next')
    if (after.phase === 'break') {
      await layout('shift break')
      if (i === 3) await reload()
      await act('next:' + (Math.floor(i / 4) % 3))
    }
  }
  const win = await state()
  assert.equal(win.phase, 'won')
  assert.deepEqual(H.path(win), [0, 1, 2, 0, 1, 2, 0])
  assert.equal(H.finale(win), 'harbor')
  assert.equal(win.right, 32)
  assert.equal(win.paid, H.cases.reduce((v, c) => v + c.paid, 0))
  assert.equal(win.coins + win.used, win.earned)
  await layout('winning summary')
  await reload()
  await panel('book')
  await close()
  await panel('badges')
  await close()
  console.log('Story complete:', await ui.localeIndex() ? '中文' : 'English', win.score, 'points,', win.owned.length, 'upgrades')
}

async function startOver(ui) {
  await ui.panel('reset')
  await ui.press('confirm')
  assert.equal(await ui.dialog.count(), 0)
  const fresh = await ui.state()
  assert.equal(fresh.phase, 'play')
  assert.equal(fresh.pos, 0)
  assert.equal(fresh.history.length, 0)
  assert.equal(fresh.score, 0)
  assert.equal(fresh.paid, 0)
  assert.deepEqual(fresh.owned, [])
  await ui.reload()
  if (!fresh.daily) await ui.begin()
  else {
    assert.equal(await ui.page.locator('[data-a="begin"]:visible').count(), 0)
    assert.equal(await ui.page.locator('.answer:visible').count(), 3)
  }
}

async function desktop(browser) {
  const ui = await session(browser, 1440, 900, 'en-US')
  const { page, dialog, panel, press, state, act, claim, reload, layout, close, find, localeIndex } = ui
  await layout('initial')
  assert.equal(await localeIndex(), 0)
  assert.ok(await page.evaluate(() => !document.getAnimations().some(a=>a.playState==='running')),
    'No animations under reduced motion')
  const first = await state()
  await page.keyboard.press('Tab')
  assert.ok(await page.evaluate(() => document.activeElement.matches('button:focus-visible')))
  await (await find('help')).focus()
  await page.keyboard.press('Enter')
  assert.equal(await dialog.count(), 1)
  await page.keyboard.press('Tab')
  // A single-button modal may transiently hand focus to browser chrome.
  if (await page.evaluate(() => document.activeElement === document.body)) await page.keyboard.press('Tab')
  assert.ok(await dialog.evaluate(el => el.contains(document.activeElement)))
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  for (const a of ['help', 'stats', 'queue', 'book', 'badges', 'upgrades']) {
    await panel(a)
    await close()
  }
  assert.deepEqual(await state(), first)
  await press('language')
  assert.equal(await localeIndex(), 1)
  assert.deepEqual(await state(), first)
  await reload()
  await press('language')
  await press('sound')
  assert.ok(await page.evaluate(() => sound))
  await page.waitForFunction(() => document.querySelector('#chime').readyState >= 2)
  await reload()
  assert.ok(await page.evaluate(() => sound))
  await press('sound')
  await panel('settings')
  await press('language')
  assert.equal(await localeIndex(), 1)
  await press('language')
  assert.equal(await localeIndex(), 0)
  await press('still')
  await close()
  assert.ok(await page.locator('body').evaluate(el => el.classList.contains('still')))
  await reload()
  assert.ok(await page.evaluate(() => still))
  await act('hint')
  assert.equal(H.freeHint(await state()), true)
  assert.equal(await (await find('hint')).isDisabled(), true)
  assert.ok((await page.locator('main .tip').textContent()).includes(H.cases[0].hint[0]))
  const scanned = await act('scan')
  assert.ok(scanned.removed >= 0)
  assert.equal(await (await find('answer:' + scanned.removed)).isDisabled(), true)
  assert.equal(await (await find('scan')).isDisabled(), true)
  await reload()
  await campaign(ui, [10, 11, 0, 4, 1, 5, 3, 7])
  await startOver(ui)
  // Player errors are corrected before settlement. An empty trust reserve ends the run.
  for (let n = 0; n < 8 && (await state()).phase !== 'lost'; n++) {
    await claim(false)
    if (n === 0) {
      assert.equal((await state()).paid, 80)
      await reload()
    }
    const after = await act('next')
    if (after.phase === 'break') await act('next:1')
  }
  assert.equal((await state()).phase, 'lost')
  assert.equal(H.finale(await state()), 'apprentice')
  assert.equal((await state()).trust, 0)
  await layout('loss')
  await reload()
  await startOver(ui)
  await claim()
  const pending = await state()
  await panel('settings')
  await panel('reset')
  await close()
  assert.deepEqual(await state(), pending)
  await act('next')
  assert.equal((await state()).phase, 'play')
  for (const [i, key] of ['a','b','c'].entries()) {
    const expected = await state()
    H.act(expected, 'answer', i)
    await page.keyboard.press(key)
    await page.evaluate(() => navigator.locks?.request('claim-harbor-save', () => {}))
    assert.deepEqual(await state(), expected, 'Keyboard choice ' + key)
    H.act(expected, 'next')
    await page.keyboard.press('Enter')
    await page.evaluate(() => navigator.locks?.request('claim-harbor-save', () => {}))
    assert.deepEqual(await state(), expected, 'Continue by keyboard')
  }
  await ui.context.close()
}

async function mobile(browser) {
  const ui = await session(browser, 390, 844, 'zh-CN')
  const { panel, press, state, act, claim, reload, layout, close, localeIndex } = ui
  assert.equal(await localeIndex(), 1)
  for (const a of ['settings', 'stats', 'help', 'badges', 'queue', 'book']) {
    await panel(a)
    await close()
  }
  await act('hint')
  await act('scan')
  const story = await state()
  await panel('daily')
  await press('switch')
  const first = await state()
  assert.equal(first.daily, true)
  assert.equal(first.deck.length, 8)
  await claim()
  const pending = await state()
  await reload()
  await panel('story')
  await press('switch')
  assert.deepEqual(await state(), story)
  await panel('daily')
  await press('switch')
  assert.deepEqual(await state(), pending)
  await act('next')
  for (let i = 1; i < 8; i++) {
    await claim()
    if ((await act('next')).phase === 'break') await act('next:2')
  }
  assert.equal((await state()).phase, 'won')
  await layout('daily win')
  await reload()
  await startOver(ui)
  assert.deepEqual((await state()).deck, first.deck)
  await panel('story')
  await press('switch')
  assert.deepEqual(await state(), story)
  await campaign(ui, [8, 9, 2, 6])
  await ui.context.close()
}

async function fallback(browser) {
  const ui = await session(browser, 320, 568, 'en-US', true)
  await ui.layout('no storage')
  for (const a of ['upgrades', 'queue', 'settings', 'help', 'badges', 'book', 'daily']) {
    await ui.panel(a)
    await ui.close()
  }
  await ui.act('hint')
  await ui.claim()
  await ui.act('next')
  assert.ok(await ui.page.locator('[role="alert"]').count())
  await ui.press('language')
  await ui.layout('no storage in Chinese')
  const inMemory = await ui.state()
  await ui.panel('daily')
  await ui.press('switch')
  assert.equal((await ui.state()).daily, true)
  await ui.panel('story')
  await ui.press('switch')
  assert.deepEqual(await ui.state(), inMemory)
  await ui.context.close()

  const narrow = await session(browser, 360, 640, 'en-US')
  const firstFile = { ...H.start(), started: true }
  await narrow.act('hint')
  await narrow.page.evaluate(() => localStorage.setItem('harbor-story', '{'))
  await narrow.page.reload()
  assert.deepEqual(await narrow.state(), firstFile)
  await narrow.page.evaluate(() => localStorage.setItem('harbor-story', JSON.stringify({ ...s, pos: 99 })))
  await narrow.page.reload()
  assert.deepEqual(await narrow.state(), firstFile)
  await narrow.layout('corrupt save recovery')
  await narrow.act('hint')
  const story = await narrow.state()
  await narrow.panel('daily')
  await narrow.press('switch')
  // An old daily save should not replace today's set or disturb the story.
  await narrow.page.evaluate(() => {
    localStorage.setItem('harbor-daily', JSON.stringify(H.start(20000101, true)))
  })
  await narrow.page.reload()
  assert.ok(await narrow.dialog.locator('[data-a=rollover]').isVisible())
  await narrow.press('toStory')
  assert.deepEqual(await narrow.state(), story)
  await narrow.panel('daily')
  await narrow.press('switch')
  assert.notEqual((await narrow.state()).seed, 20000101)
  await narrow.context.close()
}

async function main() {
  const browser = await chromium.launch({ executablePath, headless: true })
  try {
    console.log('Chromium', browser.version())
    await desktop(browser)
    console.log('Desktop checks passed')
    await mobile(browser)
    console.log('Touch and daily checks passed')
    await fallback(browser)
    console.log('Storage checks passed')
    assert.deepEqual(errors, [])
    assert.equal(purchased.size, H.upgrades.length)
    console.log({ clicks, taps, layouts, actionTypes: actions.size, purchased: purchased.size })
  } finally { await browser.close() }
}
main().catch(e => { console.error(e); process.exitCode = 1 })

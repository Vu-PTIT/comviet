import { launch } from './browser.mjs'
import assert from 'node:assert/strict'
const base = process.env.BASE_URL ?? 'http://127.0.0.1:3000'
const browser = await launch()
try {
  const p = await browser.newPage({ viewport: { width: 360, height: 800 }, deviceScaleFactor: 1 })
  const err = []
  p.on('pageerror', (e) => err.push(e))
  const req = p.request
  const { version } = await (await req.get(base + '/api/draft')).json()
  const ids = [1, 8, 5, 2, 20, 14, 7, 11]
  const plates = ids.map((dish, i) => {
    const angle = (2 * Math.PI * i) / 7
    return {
      dish,
      x: i ? 0.655 * Math.sin(angle) : 0,
      z: i ? 0.655 * Math.cos(angle) : 0,
      key: crypto.randomUUID(),
      rotation: 0,
      radius: dish === 11 ? 0.143 : 0.207,
      toppings: [],
    }
  })
  const meal = {
    plates,
    id: crypto.randomUUID(),
    schema: 1,
    seats: Array(6).fill(null),
    tray: 'metal',
    title: '',
    message: '',
    date: new Date().toISOString(),
  }
  const result = await req.put(base + '/api/draft', { data: { version, meal } })
  assert.ok(result.ok(), await result.text())
  await p.goto(base, { waitUntil: 'networkidle' })
  await p.waitForSelector('canvas[data-calls]')
  await p.waitForTimeout(1200)
  const canvas = p.locator('canvas')
  await p.screenshot({ path: 'test-results/perf.png' })
  const rect = await canvas.boundingBox()
  const x = rect.x + rect.width / 2,
    y = rect.y + rect.height / 2 - 9
  await p.mouse.move(x, y)
  await p.mouse.down()
  await p.mouse.move(x + 9, y)
  await p.waitForTimeout(350)
  await p.screenshot({ path: 'test-results/drag.png' })
  const measure = canvas.evaluate(async (canvas) => {
    const gl = canvas.getContext('webgl2')
    const debug = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : 'unknown'
    const bytes = [
      ...performance.getEntriesByType('navigation'),
      ...performance.getEntriesByType('resource'),
    ].reduce((n, e) => n + e.transferSize, 0)
    const times = []
    const start = performance.now()
    const startTime = start
    let last = start
    await new Promise((done) => {
      function step(now) {
        if (now > last) times.push(now - last)
        last = now
        if (now - startTime < 10000) requestAnimationFrame(step)
        else done()
      }
      requestAnimationFrame(step)
    })
    const elapsed = last - start
    times.sort((a, b) => a - b)
    return {
      renderer,
      bytes,
      calls: canvas.dataset.calls,
      elapsed,
      fps: (times.length * 1000) / elapsed,
      p95: times[Math.floor(times.length * 0.95)],
    }
  })
  const start = Date.now()
  let moves = 0
  while (Date.now() - start < 10200) {
    await p.mouse.move(x + 14 * Math.sin((Date.now() - start) / 280), y)
    moves++
  }
  await p.mouse.up()
  const report = await measure
  console.log(browser.version(), report, { moves })
  assert.deepEqual(err, [])
} finally {
  await browser.close()
}

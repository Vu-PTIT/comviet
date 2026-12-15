import assert from 'node:assert/strict'
import { launch } from '../browser.mjs'
import { mkdir, readFile } from 'node:fs/promises'
import { expect } from '@playwright/test'

const browser = await launch()
const base = process.env.BASE_URL ?? 'http://127.0.0.1:3000'
const errors = []
const out = '../examples'
await mkdir(out, { recursive: true })
try {
  for (const [width, height] of [
    [1366, 768],
    [360, 800],
  ]) {
    const phone = width === 360
    const p = await browser.newPage({ viewport: { width, height }, hasTouch: phone })
    p.setDefaultTimeout(6000)
    p.on('pageerror', (e) => {
      console.error(e)
      errors.push(e)
    })
    const button = (name) => p.getByRole('button', { name, exact: true })
    const click = async (name) => {
      if (phone) await button(name).tap()
      else await button(name).click()
    }
    const fetchJson = async (name) => (await p.request.get(base + '/api/' + name)).json()
    const draft = async () => (await fetchJson('draft')).meal
    await p.goto(base, { waitUntil: 'networkidle' })
    const canvas = p.locator('canvas')
    await canvas.waitFor()
    const box = await canvas.boundingBox()
    const zoom = Math.min(box.width / 2.92, (box.height - (phone ? 102 : 132)) / 2.76)
    const project = (x, z) => [
      box.x + box.width / 2 + x * zoom,
      box.y + box.height / 2 - (phone ? 9 : 14) + z * zoom * 0.923,
    ]
    const tap = async (x, z) => {
      const xy = project(x, z)
      if (phone) await p.touchscreen.tap(...xy)
      else await p.mouse.click(...xy)
    }
    await click('Cá kho tộ')
    await tap(-0.38, 0)
    await expect.poll(async () => (await draft())?.plates.length).toBe(1)
    await tap(0.39, 0)
    await click('Thêm chút')
    await click('Hành lá')
    await tap(-0.38, 0)
    await expect.poll(async () => (await draft()).plates[0].toppings.length).toBe(1)
    await click('Món chính')
    await p.mouse.move(...project(-0.38, 0))
    await p.mouse.down()
    await p.mouse.move(...project(-0.38, -0.35), { steps: 4 })
    await p.mouse.up()
    await expect.poll(async () => (await draft()).plates[0].z).toBeLessThan(-0.25)
    await click('Hoàn tác')
    await expect.poll(async () => (await draft()).plates[0].z).toBeGreaterThan(-0.08)
    assert.deepEqual(
      (await draft()).plates.map((d) => d.toppings.length),
      [1, 0],
    )
    await tap(0.39, 0)
    await click('Xoay')
    await click('Đổi cỡ')
    await click('Dời')
    await tap(0.32, 0.22)
    await expect.poll(async () => (await draft()).plates[1].z).toBeGreaterThan(0.15)
    const presets = await fetchJson('presets')
    await click('Mâm gợi ý')
    for (const preset of presets) {
      await click(preset.name)
      await expect.poll(async () => (await draft()).plates.map((d) => d.dish)).toEqual(preset.dishes)
    }
    console.log(width, 'nine presets, garnish, rotate, resize, drag, undo passed')
    await click('Mâm tre')
    await click('Bữa cơm miền Tây')
    await click('Món chính')
    await click('Gắp mời')
    await tap(-0.37, -0.3)
    await tap(0.97, -1.02)
    await expect.poll(async () => (await draft()).seats[0]).toBe(1)
    await p.reload({ waitUntil: 'networkidle' })
    await canvas.waitFor()
    await p.waitForTimeout(900)
    await p.screenshot({ path: out + '/' + (phone ? 'mobile' : 'desktop') + '.png' })
    await click('Mời cả nhà!')
    await p.getByLabel('Tên bữa cơm').fill('Chiều mưa ở nhà ba')
    await p.getByLabel('Lời nhắn').fill('Ba ăn miếng cá, con gỡ xương rồi.')
    await p.waitForTimeout(250)
    const download = p.waitForEvent('download')
    await click('Tải ảnh')
    const file = await download
    const bytes = await readFile(await file.path())
    assert.equal(bytes.readUInt32BE(16), 1080)
    assert.equal(bytes.readUInt32BE(20), 1350)
    if (!phone) await file.saveAs(out + '/mam-com.png')
    await expect.poll(async () => (await fetchJson('meals')).length).toBe(1)
    await click('Bày tiếp')
    await click('Sổ cơm nhà')
    await click('Bày lại')
    await p.route('**/api/**', (r) => r.abort())
    await click('Mâm gợi ý')
    await click('Tan học về')
    await p.waitForTimeout(900)
    await click('Mời cả nhà!')
    const localPhoto = p.waitForEvent('download')
    await click('Tải ảnh')
    await localPhoto
    await click('Bày tiếp')
    await p.unroute('**/api/**')
    await p.evaluate(() => window.dispatchEvent(new Event('online')))
    await expect.poll(async () => (await draft()).title).toBe('Tan học về')
    await expect.poll(async () => (await fetchJson('meals')).length).toBe(2)
    assert.equal((await fetchJson('meals')).filter((m) => m.title === 'Chiều mưa ở nhà ba').length, 1)
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width)
    console.log(width, 'invite, reload, export, archive, offline sync passed')
    await p.close()
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}

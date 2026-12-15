import { launch } from './browser.mjs'
import { expect } from '@playwright/test'
import assert from 'node:assert/strict'
const base = process.env.BASE_URL ?? 'http://127.0.0.1:3000'
const browser = await launch()
const page = await browser.newPage({ viewport: { width: 1100, height: 750 }, reducedMotion: 'reduce' })
const errors = []
page.on('pageerror', (e) => errors.push(e))
try {
  await page.goto(base, { waitUntil: 'networkidle' })
  const foods = await (await page.request.get(base + '/api/catalog')).json()
  const button = (name) => page.getByRole('button', { name, exact: true })
  const canvas = page.locator('canvas')
  const rect = await canvas.boundingBox()
  const capture = () =>
    page.screenshot({
      clip: {
        x: Math.round(rect.width / 2) - 65,
        y: Math.round(rect.y + rect.height / 2) - 79,
        width: 130,
        height: 130,
      },
    })
  const images = new Set()
  for (const food of foods) {
    await button(food.group).click()
    const choice = button(food.name)
    await choice.click()
    await page.mouse.click(rect.width / 2, rect.y + rect.height / 2 - 14)
    await expect(choice).toContainText('1')
    await expect(button('Gắp mời')).toBeEnabled({ enabled: food.pickable })
    await expect(button('Mời cả nhà!')).toBeEnabled({ enabled: food.group !== 'Đồ chấm' })
    await expect.poll(() => choice.locator('img').evaluate((img) => img.naturalWidth)).toBeGreaterThan(0)
    await page.waitForTimeout(180)
    images.add((await capture()).toString('base64'))
    await button('Hoàn tác').click()
  }
  assert.equal(foods.length, 40)
  assert.equal(images.size, 40)
  for (const n of [2, 6, 4]) {
    await page.locator('nav button').first().click()
    await page
      .getByRole('dialog')
      .getByText(n + ' người', { exact: true })
      .click()
    await expect(button(n + ' người')).toBeVisible()
  }
  await button('Mâm gợi ý').click()
  await button('Bữa cơm chay').click()
  await button('Thêm chút').click()
  await expect(button('Dầu hành')).toBeVisible()
  assert.deepEqual(errors, [])
  console.log('40 distinct dish renders, thumbnails, invite rules, vegetarian garnish, seating passed')
} finally {
  await browser.close()
}

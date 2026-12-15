import { expect, test } from '@playwright/test'

test('both previews work with a keyboard and preserve state across views', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const assets: string[] = []
  page.on('request', (request) => assets.push(request.url()))
  await page.goto('./')

  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('I’m keen').focus()
  await page.keyboard.press('Enter')
  await expect(page.getByText(/Chat unlocked/)).toBeVisible()
  await expect(button('Reset invitation')).toBeFocused()

  await button('Review').focus()
  await page.keyboard.press('Enter')
  await expect(page.getByText('Needs review')).toBeVisible()
  await expect(button('Back to invoice')).toBeFocused()
  await button('List').click()
  await expect(page.locator('canvas')).toHaveCount(0)
  await button('Build notes').last().click()
  await expect(page.getByText('Matching in the browser')).toBeVisible()
  await button('Gallery').click()
  await button('Back to invoice').click()
  await button('Reset invitation').click()
  await expect(button('I’m keen')).toBeFocused()

  await expect(button('Play motion')).toBeVisible()
  expect(assets.some((url) => url.includes('/motion-') || url.endsWith('/cove.webp'))).toBe(false)
})

test('the hosted build loads both scenes and supports pause and resume', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.url())
  })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('./')
  await expect(page.locator('canvas')).toHaveCount(2)
  for (const canvas of await page.locator('canvas').all()) {
    await expect.poll(() => canvas.evaluate((el) => el.width)).toBeGreaterThan(320)
  }
  // Sample the water below the invitation. The same HTML canvas survives a pause.
  const sample = () =>
    page.locator('canvas[data-scene="cove"]').evaluate((canvas: HTMLCanvasElement) => {
      const ctx = canvas.getContext('2d')!
      const pixels = ctx.getImageData(canvas.width / 2, canvas.height * 0.94, 24, 8)
      return pixels.data.reduce((sum, channel) => sum + channel, 0)
    })
  const firstFrame = await sample()
  await expect.poll(sample).not.toBe(firstFrame)
  await page.getByRole('button', { name: 'Pause motion' }).click()
  await expect(page.getByRole('button', { name: 'Play motion' })).toBeVisible()
  const paused = await sample()
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        )
      }),
  )
  expect(await sample()).toBe(paused)
  await page.getByRole('button', { name: 'Play motion' }).click()
  await expect.poll(sample).not.toBe(paused)
  expect(errors).toEqual([])
})

test('narrow screens retain demo links and controls without WebGL', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => {
    // Simulate the context creation failure seen when hardware acceleration is unavailable.
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = new Proxy(original, {
      apply(fn, canvas, args) {
        return args[0] === 'webgl2' ? null : Reflect.apply(fn, canvas, args)
      },
    })
  })
  await page.goto('./')
  await expect(page.getByRole('link', { name: /Try Also Keen/ })).toHaveAttribute(
    'href',
    'https://demo.alsokeen.com/',
  )
  await expect(page.getByRole('link', { name: /Try Split Review/ })).toHaveAttribute(
    'href',
    'https://baikjy0215.github.io/split-review/',
  )
  await expect(page.getByRole('button', { name: /motion/ })).toHaveCount(0)
  await page.getByRole('button', { name: 'Review', exact: true }).click()
  await expect(page.getByText('Needs review')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})

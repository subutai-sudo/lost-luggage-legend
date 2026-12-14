import { test, expect } from './browser-fixture.mjs'

/**
 * Composition contract for the boarding-pass homepage (v3).
 *
 * This replaces the earlier window-frame lock: the Commander asked for a new
 * design, so the assertions describe the new composition at the same level of
 * strictness — the photograph must genuinely fill the hero, the pass must sit
 * inside it without colliding with the jump link, the heading must stay legible
 * over photography in both themes, and the label colours must clear WCAG AA.
 */

const CREAM = 'rgb(253, 250, 244)'

function luminance(rgb) {
  const [r, g, b] = (rgb.match(/[\d.]+/g) || [0, 0, 0]).map(Number).slice(0, 3)
  const channel = v => {
    v /= 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

for (const width of [320, 390, 768, 1024, 1440]) {
  for (const theme of ['light', 'dark']) {
    test(`${width}px ${theme}: photograph fills the hero, the pass sits inside it, and the labels clear AA`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.addInitScript(t => localStorage.setItem('lll-theme', t), theme)
      await page.goto('/?month=1', { waitUntil: 'domcontentloaded' })
      await expect(page.locator('[data-goldilocks-home]')).toHaveAttribute('data-ready', 'true')
      await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(theme === 'dark')

      const hero = page.locator('[data-hero-image]')
      await expect(hero).toHaveCount(1)
      await expect(hero).toHaveAttribute('alt', 'Maldives — destination photograph')
      await hero.evaluate(img => img.decode())
      expect(await hero.evaluate(img => img.naturalWidth > 0 && img.naturalHeight > 0)).toBe(true)

      await expect(page.locator('[data-travel-ticket] [data-ticket-month]')).toHaveText('January')
      await expect(page.locator('[data-travel-ticket] [data-feature-title]')).toHaveText('Maldives')

      const m = await page.evaluate(() => {
        const rect = el => el.getBoundingClientRect().toJSON()
        const scene = document.querySelector('[data-hero-scene]')
        const image = document.querySelector('img[data-hero-image]')
        const pass = document.querySelector('[data-travel-ticket]')
        const jump = document.querySelector('a[href="#month-picker"]:not([class*="skip"])')
        const h1 = scene.querySelector('h1')
        const card = document.querySelector('[data-results] article')
        const tag = card && card.querySelector('p')
        const style = el => getComputedStyle(el)
        return {
          scene: rect(scene),
          image: rect(image),
          pass: rect(pass),
          jump: rect(jump),
          heading: { text: h1.textContent.replace(/\s+/g, ' ').trim(), color: style(h1).color },
          cardTag: tag ? { color: style(tag).color, background: style(card).backgroundColor } : null,
          overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
          viewport: document.documentElement.clientWidth,
          months: document.querySelectorAll('button[data-month]').length,
          cards: document.querySelectorAll('[data-results] article').length,
        }
      })

      expect(m.heading.text, 'the headline is the design’s promise').toContain('Take the window seat.')
      expect(m.heading.color, 'heading stays cream over the photograph in both themes').toBe(CREAM)
      expect(m.scene.height, 'hero keeps a substantial frame').toBeGreaterThanOrEqual(480)
      expect(m.image.width, 'photograph spans the hero').toBeGreaterThanOrEqual(m.scene.width - 2)
      expect(m.image.height, 'photograph spans the hero').toBeGreaterThanOrEqual(m.scene.height - 2)
      expect(m.image.top).toBeLessThanOrEqual(m.scene.top + 2)

      // The pass is the object being handed to the reader; it must sit inside
      // the hero and leave the jump link alone.
      expect(m.pass.top).toBeGreaterThanOrEqual(m.scene.top - 1)
      expect(m.pass.bottom).toBeLessThanOrEqual(m.scene.bottom + 1)
      expect(m.jump.bottom).toBeLessThanOrEqual(m.scene.bottom + 1)
      const collide = m.jump.left < m.pass.right && m.jump.right > m.pass.left && m.jump.top < m.pass.bottom && m.jump.bottom > m.pass.top
      expect(collide, 'jump link and boarding pass must not cover each other').toBe(false)

      expect(m.overflow, 'no horizontal overflow').toBeLessThanOrEqual(m.viewport + 1)
      expect(m.months).toBe(12)
      expect(m.cards).toBe(6)

      if (m.cardTag) {
        const ratio = contrast(m.cardTag.color, m.cardTag.background)
        expect(ratio, `card label contrast ${ratio.toFixed(2)}:1 must clear AA normal`).toBeGreaterThanOrEqual(4.5)
      }

      // The jump link really goes to the month picker, and the calendar answers.
      await page.getByRole('link', { name: 'Choose your month', exact: true }).click()
      await expect(page.locator('#month-picker')).toBeInViewport()
      await page.locator('button[data-month="3"]').click()
      await expect(page.locator('[data-ticket-month]')).toHaveText('March')
      await expect(page.locator('[data-results] > article')).toHaveCount(6)

      // Controls are thumb-sized at every width.
      for (const month of [1, 3, 12]) {
        const box = await page.locator(`button[data-month="${month}"]`).boundingBox()
        expect(box.width, `month ${month} width`).toBeGreaterThanOrEqual(44)
        expect(box.height, `month ${month} height`).toBeGreaterThanOrEqual(44)
      }
    })
  }
}

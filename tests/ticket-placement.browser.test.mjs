import { test, expect } from './browser-fixture.mjs'

/**
 * Placement contract for the boarding pass (v3).
 *
 * The old assertion also pinned a -5..-12 degree tilt and a full aircraft
 * window that no longer exist. The part that mattered — the pass must never sit
 * over a single line of the headline, the standfirst or the month action — is
 * kept verbatim, and the pass is now additionally required to stay inside the
 * hero rather than merely inside the viewport.
 */
for (const width of [320, 390, 1024, 1280, 1440]) {
  test(`${width}px: boarding pass stays in the hero without covering a word of the intro`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 })
    await page.goto('/?month=1', { waitUntil: 'domcontentloaded' })
    await expect(page.locator('[data-goldilocks-home]')).toHaveAttribute('data-ready', 'true')
    await page.evaluate(() => document.fonts.ready)
    const box = await page.evaluate(() => {
      const ticket = document.querySelector('[data-travel-ticket]')
      const scene = document.querySelector('[data-hero-scene]')
      const matrix = new DOMMatrix(getComputedStyle(ticket).transform)
      const elements = [
        document.querySelector('[data-hero-scene] h1'),
        document.querySelector('[data-hero-scene] h1 + p'),
        document.querySelector('[data-hero-scene] a[href="#month-picker"]'),
      ]
      // Every rendered line of the intro must have the intro on top, not the pass.
      const clear = elements.every(element => {
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
        let node
        while ((node = walker.nextNode())) {
          if (!node.textContent.trim()) continue
          const range = document.createRange()
          range.selectNodeContents(node)
          for (const rect of range.getClientRects()) {
            const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)
            if (!element.contains(hit)) return false
          }
        }
        return true
      })
      return {
        ticket: ticket.getBoundingClientRect().toJSON(),
        scene: scene.getBoundingClientRect().toJSON(),
        angle: (Math.atan2(matrix.b, matrix.a) * 180) / Math.PI,
        clear,
        scroll: document.documentElement.scrollWidth,
      }
    })
    expect(box.ticket.width, 'pass stays card-sized, not a page-wide slab').toBeLessThanOrEqual(480)
    if (width >= 1080) {
      expect(Math.abs(box.angle), 'on a wide screen the pass keeps a slight tilt, never a jaunty one').toBeGreaterThanOrEqual(0.5)
      expect(Math.abs(box.angle)).toBeLessThanOrEqual(4)
    } else {
      expect(box.angle, 'on a phone the pass sits square — no tilt to fight the thumb').toBe(0)
    }
    expect(box.clear, 'headline, standfirst and month action remain unobscured').toBe(true)
    expect(box.ticket.left).toBeGreaterThanOrEqual(0)
    expect(box.ticket.right).toBeLessThanOrEqual(width)
    expect(box.scroll).toBeLessThanOrEqual(width + 1)
    expect(box.ticket.top, 'pass lives inside the hero').toBeGreaterThanOrEqual(box.scene.top - 1)
    expect(box.ticket.bottom).toBeLessThanOrEqual(box.scene.bottom + 1)
  })
}

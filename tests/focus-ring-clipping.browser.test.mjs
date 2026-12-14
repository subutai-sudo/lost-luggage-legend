import { test, expect } from './browser-fixture.mjs'

/**
 * A focus ring is only a focus ring if you can see it. `overflow: hidden` on any
 * ancestor of a focused element silently clips the outline, and no contrast test
 * catches it — the styles are correct, the pixels are gone. Claude flagged the
 * card doing exactly this; this is the guard.
 */
test('no card link has its focus ring clipped by an ancestor', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1000 })
  await page.goto('/?month=12', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('[data-goldilocks-home]')).toHaveAttribute('data-ready', 'true')
  await page.evaluate(() => document.fonts.ready)

  const report = await page.evaluate(() => {
    const links = [...document.querySelectorAll('[data-results] article a[href]')]
    return links.map(link => {
      const style = getComputedStyle(link)
      const clipping = []
      for (let node = link.parentElement; node && node !== document.body; node = node.parentElement) {
        const overflow = getComputedStyle(node).overflow
        if (overflow !== 'visible') clipping.push(`${node.tagName.toLowerCase()}.${(node.className || '').toString().split(' ')[0]}=${overflow}`)
      }
      return {
        label: (link.textContent || '').trim().slice(0, 40),
        outlineWidth: parseFloat(style.outlineWidth) || 0,
        outlineStyle: style.outlineStyle,
        outlineOffset: parseFloat(style.outlineOffset) || 0,
        clipping,
      }
    })
  })

  expect(report.length, 'the shortlist renders cards to check').toBeGreaterThan(0)
  for (const link of report) {
    expect(link.clipping, `"${link.label}" has a clipping ancestor: ${link.clipping.join(', ')}`).toEqual([])
  }

  // And a focused link really does paint a ring. Reach it with the keyboard,
  // because :focus-visible deliberately ignores a programmatic .focus().
  await page.locator('body').click({ position: { x: 5, y: 5 } })
  let reached = false
  for (let i = 0; i < 40 && !reached; i += 1) {
    await page.keyboard.press('Tab')
    reached = await page.evaluate(() => {
      const el = document.activeElement
      return !!el && !!el.closest('[data-results] article')
    })
  }
  expect(reached, 'a keyboard user can reach a card link').toBe(true)
  const focused = await page.evaluate(() => {
    const s = getComputedStyle(document.activeElement)
    return { width: parseFloat(s.outlineWidth) || 0, style: s.outlineStyle }
  })
  expect(focused.width).toBeGreaterThanOrEqual(2)
  expect(focused.style).toBe('solid')
})

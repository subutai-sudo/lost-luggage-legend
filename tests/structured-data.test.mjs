import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import { createRequire } from 'node:module'
import ts from 'typescript'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

/**
 * Structured data is a published claim, so it gets the same treatment as the rest of
 * the design surface: a test that fails when it disappears, drifts from the page it
 * describes, or stops being parseable JSON.
 */
const require = createRequire(import.meta.url)
const read = path => fs.readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

const SITE_ORIGIN = 'https://lostluggagelegend.com'
const stubSite = {
  SITE_ORIGIN,
  SITE_NAME: 'Lost Luggage Legend',
  siteUrl: path => `${SITE_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`,
}

function load(relativePath) {
  const source = read(relativePath)
  const code = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText
  const module = { exports: {} }
  const localRequire = id => {
    if (id === '@/lib/site' || id === './site') return stubSite
    if (id === '@/lib/structuredData') return load('src/lib/structuredData.ts')
    if (id === 'react') return React
    if (id === 'react/jsx-runtime') return require('react/jsx-runtime')
    throw new Error(`unexpected import ${id}`)
  }
  vm.runInThisContext(`(function(require,module,exports){${code}\n})`)(localRequire, module, module.exports)
  return module.exports
}

const sd = load('src/lib/structuredData.ts')

test('site-wide identity names one publisher and one site', () => {
  const org = sd.organizationNode()
  const site = sd.websiteNode()
  assert.equal(org['@type'], 'Organization')
  assert.equal(org['@id'], `${SITE_ORIGIN}/#organization`)
  assert.equal(org.url, SITE_ORIGIN)
  assert.match(org.logo.url, /^https:\/\/lostluggagelegend\.com\/brand\//)
  assert.equal(site['@type'], 'WebSite')
  assert.equal(site.url, SITE_ORIGIN)
  assert.deepEqual(site.publisher, { '@id': org['@id'] }, 'the site must point at the same publisher node')
})

test('breadcrumbs count from one and use absolute URLs', () => {
  const crumbs = sd.guideCrumbs('Maldives', 'maldives')
  const node = sd.breadcrumbNode(crumbs)
  assert.equal(node['@type'], 'BreadcrumbList')
  assert.deepEqual(node.itemListElement.map(item => item.position), [1, 2, 3])
  assert.deepEqual(node.itemListElement.map(item => item.item), [
    'https://lostluggagelegend.com/',
    'https://lostluggagelegend.com/guides',
    'https://lostluggagelegend.com/guides/maldives',
  ])
  assert.equal(node['@id'], 'https://lostluggagelegend.com/guides/maldives#breadcrumb')
  for (const item of node.itemListElement) {
    assert.match(item.item, /^https:\/\//, 'a relative crumb item is ignored by crawlers')
  }
})

test('a page node is identified by its own URL and joins the site graph', () => {
  const crumbs = sd.guideCrumbs('Maldives', 'maldives')
  const page = sd.webPageNode({ path: '/guides/maldives', name: 'Maldives travel guide', description: 'Islands.', image: 'https://images.unsplash.com/x', crumbs })
  assert.equal(page['@id'], 'https://lostluggagelegend.com/guides/maldives#webpage')
  assert.equal(page.url, 'https://lostluggagelegend.com/guides/maldives')
  assert.deepEqual(page.isPartOf, { '@id': `${SITE_ORIGIN}/#website` })
  assert.deepEqual(page.breadcrumb, { '@id': `${SITE_ORIGIN}/guides/maldives#breadcrumb` }, 'the page must reference the exact breadcrumb @id it ships')
  assert.equal(page.primaryImageOfPage.url, 'https://images.unsplash.com/x')
})

test('a page without an image omits the image rather than emitting null', () => {
  const page = sd.webPageNode({ path: '/guides', name: 'All guides', description: 'Index.' })
  assert.equal('primaryImageOfPage' in page, false)
})

test('the guide index declares its whole inventory', () => {
  const items = [{ name: 'Bangkok', path: '/guides/bangkok' }, { name: 'Lisbon', path: '/guides/lisbon' }]
  const node = sd.itemListNode({ path: '/guides', name: 'Destination guides', items })
  assert.equal(node.numberOfItems, 2)
  assert.deepEqual(node.itemListElement.map(item => item.position), [1, 2])
  assert.equal(node.itemListElement[1].url, `${SITE_ORIGIN}/guides/lisbon`)
})

test('the renderer cannot be broken out of by a hostile title', () => {
  const { JsonLd } = load('src/components/JsonLd.tsx')
  const hostile = '</script><script>alert(1)</script>'
  const html = renderToStaticMarkup(React.createElement(JsonLd, { data: { '@type': 'WebPage', name: hostile } }))
  assert.equal(html.split('</script>').length - 1, 1, 'exactly one closing tag: the component\'s own')
  assert.ok(!html.includes('<script>alert'), 'no injected element may survive')
  const payload = html.replace(/^<script[^>]*>/, '').replace(/<\/script>$/, '')
  assert.equal(JSON.parse(payload).name, hostile, 'the escape must decode back to the original value')
})

test('the pages that claim structured data actually render it', () => {
  // Wired-but-unrendered is the failure this catches: the builders can be perfect and
  // a page can still forget to mount them.
  const wiring = {
    'src/app/layout.tsx': ['organizationNode', 'websiteNode', '<JsonLd'],
    'src/app/guides/page.tsx': ['itemListNode', 'breadcrumbNode', '<JsonLd'],
    'src/app/guides/[slug]/page.tsx': ['guideCrumbs', 'breadcrumbNode', '<JsonLd'],
    'src/app/golf/[slug]/page.tsx': ['golfCrumbs', 'breadcrumbNode', '<JsonLd'],
  }
  for (const [file, needles] of Object.entries(wiring)) {
    const source = read(file)
    for (const needle of needles) {
      assert.ok(source.includes(needle), `${file} must reference ${needle}`)
    }
  }
})

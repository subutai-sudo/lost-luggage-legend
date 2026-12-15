import { SITE_NAME, SITE_ORIGIN, siteUrl } from '@/lib/site'

/**
 * JSON-LD builders for the one structured-data surface this site publishes:
 * Organization + WebSite once site-wide, then BreadcrumbList and WebPage per page.
 *
 * Deliberately absent: Article datePublished/dateModified and AggregateRating. The
 * guides carry no publication date and no collected reviews, so inventing either
 * would be a markup claim the page cannot support — the exact thing Google's
 * structured-data policy penalises, and a lie a reader could catch by looking at the
 * page. Breadcrumbs and page identity are claims the pages actually make.
 */
export type JsonLdNode = Record<string, unknown>

export const ORGANIZATION_ID = `${SITE_ORIGIN}/#organization`
export const WEBSITE_ID = `${SITE_ORIGIN}/#website`
const LOGO_URL = `${SITE_ORIGIN}/brand/goldilocks-mark.svg`

export interface Crumb {
  name: string
  path: string
}

export function organizationNode(): JsonLdNode {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: SITE_NAME,
    url: SITE_ORIGIN,
    logo: { '@type': 'ImageObject', url: LOGO_URL },
  }
}

export function websiteNode(): JsonLdNode {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE_NAME,
    url: SITE_ORIGIN,
    inLanguage: 'en',
    publisher: { '@id': ORGANIZATION_ID },
  }
}

export function breadcrumbNode(crumbs: Crumb[]): JsonLdNode {
  // Positions start at 1, not 0: the vocabulary counts from one, and a list that
  // starts at zero is silently ignored rather than loudly rejected.
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    '@id': `${siteUrl(crumbs[crumbs.length - 1]?.path ?? '/')}#breadcrumb`,
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: siteUrl(crumb.path),
    })),
  }
}

export function webPageNode(input: {
  path: string
  name: string
  description: string
  image?: string
  crumbs?: Crumb[]
}): JsonLdNode {
  const url = siteUrl(input.path)
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: input.name,
    description: input.description,
    isPartOf: { '@id': WEBSITE_ID },
    inLanguage: 'en',
    ...(input.image ? { primaryImageOfPage: { '@type': 'ImageObject', url: input.image } } : {}),
    ...(input.crumbs ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
  }
}

export function itemListNode(input: { path: string; name: string; items: Crumb[] }): JsonLdNode {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': `${siteUrl(input.path)}#itemlist`,
    name: input.name,
    numberOfItems: input.items.length,
    itemListElement: input.items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: siteUrl(item.path),
    })),
  }
}

/** The trail every guide shares: home, the guide index, then the guide itself. */
export function guideCrumbs(title: string, slug: string): Crumb[] {
  return [
    { name: 'Home', path: '/' },
    { name: 'Guides', path: '/guides' },
    { name: title, path: `/guides/${slug}` },
  ]
}

export function golfCrumbs(title: string, slug: string): Crumb[] {
  return [
    { name: 'Home', path: '/' },
    { name: 'Golf', path: '/golf' },
    { name: title, path: `/golf/${slug}` },
  ]
}

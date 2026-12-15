import type { JsonLdNode } from '@/lib/structuredData'

/**
 * Renders JSON-LD inside a script tag.
 *
 * `<` is escaped to `\u003c` throughout, which is the only character that can end the
 * script element early: guide titles, excerpts and slugs reach this component, and a
 * destination called "Café <Bar>" would otherwise close the tag and inject markup.
 * `\u003c` is a valid JSON string escape, so search engines read the same value.
 */
export function JsonLd({ data }: { data: JsonLdNode | JsonLdNode[] }) {
  const payload = JSON.stringify(data).replace(/</g, '\\u003c')
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: payload }} />
}

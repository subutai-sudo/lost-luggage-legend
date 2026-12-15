import type { Metadata } from 'next'
import './globals.css'
import { ThemeProvider } from '@/components/ThemeProvider'
import { themeBootScript } from '@/components/themeBoot'
import { CurrencyProvider } from '@/components/CurrencyProvider'
import UmamiAnalytics from '@/components/UmamiAnalytics'
import { JsonLd } from '@/components/JsonLd'
import { organizationNode, websiteNode } from '@/lib/structuredData'
import { SITE_ORIGIN, siteUrl } from '@/lib/site'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  icons: {
    icon: [
      { url: '/brand/goldilocks-mark.svg', type: 'image/svg+xml', sizes: 'any' },
      { url: '/brand/favicon-32.png', type: 'image/png', sizes: '32x32' },
    ],
    apple: [{ url: '/brand/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  title: {
    default: 'Lost Luggage Legend | Premium Destination Travel Guides',
    template: '%s | Lost Luggage Legend',
  },
  description:
    'In-depth travel destination guides for the discerning traveler. Live price comparisons, flight time estimates, and honest editorial — no sponsored content.',
  keywords: 'travel guides, destination guides, travel tips, best time to visit, travel comparison',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl('/'),
    siteName: 'Lost Luggage Legend',
    title: 'Lost Luggage Legend | Premium Destination Travel Guides',
    description:
      'In-depth travel destination guides for the discerning traveler. Live price comparisons, flight time estimates, and honest editorial.',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1200&q=85',
        width: 1200,
        height: 630,
        alt: 'Lost Luggage Legend — Premium Travel Guides',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Lost Luggage Legend | Premium Destination Travel Guides',
    description:
      'In-depth travel destination guides for the discerning traveler. Live price comparisons, flight time estimates.',
    images: ['https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1200&q=85'],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    // The theme boot script sets class/data-theme before hydration (that is the
    // whole point of it — no flash of the wrong theme), so React must not treat
    // the difference on <html> as an error.
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* Resolve the theme before first paint so a dark-mode visitor never
            sees a white flash. Keep in step with ThemeProvider. */}
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <UmamiAnalytics />
        {/* Site identity for every route: names the publisher once, so the
            per-page WebPage nodes can reference it by @id instead of repeating it. */}
        <JsonLd data={[organizationNode(), websiteNode()]} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,opsz,wght@0,8..60,300;0,8..60,400;0,8..60,700;1,8..60,300&display=swap" rel="stylesheet" />
        {/* Disable Nova's automatic openings, not deliberate affiliate links or
            LinkSwap. Recheck these options when the live vendor script changes. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(s,t,a){
              s.Stay22=s.Stay22||{};
              s.Stay22.params={
                lmaID:'69d481c8e570ac3a76202d74',
                disableLinkSwap:false,
                nova:{
                  disabledMethods:['ahref','whitespace'],
                  disabledMediums:['undertab','underpop','overpop'],
                  force:false
                }
              };
              var twenty=t.createElement(a);
              var two=t.getElementsByTagName(a)[0];
              twenty.async=1;
              twenty.src='https://scripts.stay22.com/letmeallez.js';
              two.parentNode.insertBefore(twenty,two);
            })(window,document,'script')`,
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400;1,500;1,600&family=Source+Sans+3:wght@300;400;500;600;700&display=swap" rel="stylesheet" />


        {/* Analytics: UmamiAnalytics in the head is the single production
            tracker. A second provider (Plausible) used to load here as well;
            both fired on every page, double-counting visits. Removed so the
            numbers staff make content decisions from leave a single trace. */}
      </head>
      <body className="min-h-screen">
        <CurrencyProvider>
          <ThemeProvider>
            {children}
          </ThemeProvider>
        </CurrencyProvider>
      </body>
    </html>
  )
}

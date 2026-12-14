'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Navbar } from '@/components/Navbar'
import { AviationMark } from '@/components/AviationMark'
import { NewsletterSignup } from '@/components/NewsletterSignup'
import { SeasonalReason } from '@/components/SeasonalReason'
import { SavedDestinationsProvider, SaveDestinationButton, SavedDestinationsPanel } from '@/components/SavedDestinations'
import type { SeasonalDisplayCatalog } from '@/lib/seasonalReasons'
import { discoveryImage, getMonthPreviews, getMonthSelection, MONTH_NAMES, readTravelMonth, type GoldilocksDestination } from '@/lib/goldilocksDiscovery'
import styles from './HomeV3.module.css'

interface Props { guides: GoldilocksDestination[]; initialMonth: number; year: number; seasonalCatalog: SeasonalDisplayCatalog }

/* One line per month, from the copy deck: written to be true of a good place in
   that month rather than of one city, so the copy cannot rot into a false claim. */
const MONTH_LINES = [
  'The year opens and the horizon is empty.',
  'A short month that asks to be used well.',
  'The year turns quietly, and you notice it.',
  'Colour comes back to the streets, and to you.',
  'Everything opens at once, including your itinerary.',
  'Evenings stretch, and nobody is in a hurry.',
  'Days that dissolve gently into one another.',
  'A wide-open month, best spent looking outward.',
  'The world quiets, and the edges come clear.',
  'A gentler pace, and time left over for nothing.',
  'A month for wandering with no particular plan.',
  'The year ends somewhere you would rather be.',
]

export function GoldilocksHome({ guides, initialMonth, year, seasonalCatalog }: Props) {
  const [month, setMonth] = useState(initialMonth)
  const [ready, setReady] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const approachButton = useRef<HTMLButtonElement>(null)
  const monthsRef = useRef<HTMLDivElement>(null)
  const { featured, shortlist, total } = useMemo(() => getMonthSelection(guides, month), [guides, month])
  const previews = useMemo(() => getMonthPreviews(guides), [guides])

  useEffect(() => {
    const synchronize = () => {
      // Preserve incoming links made before booking search moved downstream.
      if (window.location.hash === '#compare-prices') {
        window.location.replace('/plan#compare-prices')
        return
      }
      setMonth(readTravelMonth(window.location.search, new Date().getMonth() + 1))
      setReady(true)
    }
    synchronize()
    window.addEventListener('popstate', synchronize)
    window.addEventListener('hashchange', synchronize)
    // Long-lived tabs roll over only when no explicit month was selected.
    const timer = window.setInterval(synchronize, 60_000)
    return () => {
      window.removeEventListener('popstate', synchronize)
      window.removeEventListener('hashchange', synchronize)
      window.clearInterval(timer)
    }
  }, [])

  // On a phone the rail is a horizontal scroller, so the chosen month can sit
  // off-screen. Centre it whenever the selection changes; a no-op on the
  // desktop grid, where there is nothing to scroll.
  useEffect(() => {
    const box = monthsRef.current
    if (!box || box.scrollWidth <= box.clientWidth + 4) return
    const button = box.querySelector<HTMLElement>(`[data-month="${month}"]`)
    if (!button) return
    const target = button.offsetLeft - (box.clientWidth - button.offsetWidth) / 2
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    box.scrollTo({ left: Math.max(0, target), behavior: reduced ? 'auto' : 'smooth' })
  }, [month, ready])

  function chooseMonth(next: number) {
    setMonth(next)
    const url = new URL(window.location.href)
    url.searchParams.set('month', String(next))
    url.hash = ''
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}`)
  }

  return (
    <SavedDestinationsProvider guides={guides}>
      <div className={styles.root} data-goldilocks-home data-design-edition="travel" data-ready={ready}>
        <a className={styles.skip} href="#month-picker">Skip to month picker</a>
        <main id="main-content">
          <section id="goldilock" data-hero-scene className={styles.hero} aria-label="Goldilocks Zone seasonal destination finder">
            <div className={styles.navigation}><Navbar appearance="cinematic" /></div>

            <div className={styles.heroMedia} data-aircraft-window>
              <div className={styles.heroWell} data-window-well>
                <Image
                  key={featured.id}
                  className={styles.heroImage}
                  data-hero-image
                  src={discoveryImage(featured.image, 1600)}
                  alt={`${featured.title} — destination photograph`}
                  fill
                  sizes="100vw"
                  fetchPriority="high"
                  priority
                />
              </div>
              <span className={styles.heroScrim} aria-hidden="true" />
              <span className={styles.heroGrain} aria-hidden="true" />
              <span className={styles.heroSill} data-window-sill aria-hidden="true" />
            </div>

            <div className={styles.flightPath} aria-hidden="true">
              <AviationMark variant="flight-path" />
            </div>

            <div className={styles.heroInner}>
              <div className={styles.intro}>
                <p className={styles.eyebrow}>
                  <AviationMark className={styles.introPlane} />
                  Pick a month. Meet six places to go.
                </p>
                <h1 className={styles.h1}>
                  Take the{' '}
                  <br />
                  <em>window seat.</em>
                </h1>
                <p className={styles.sub}>
                  A seasonal shortlist of six destinations for every month of the year, chosen by editors
                  and written to be read.
                </p>
                <a className={styles.jump} href="#month-picker">
                  Choose your month <span aria-hidden="true">↓</span>
                </a>
              </div>

              <div className={styles.pass} data-travel-ticket>
                <div className={styles.passBody}>
                  <div className={styles.passTop} data-ticket-edition>
                    <span>LLL / Goldilocks</span>
                    <AviationMark />
                    <span>Destination edition</span>
                  </div>

                  <div className={styles.passRow}>
                    <div className={styles.passField}>
                      <span className={styles.fieldLabel}>From</span>
                      <span className={styles.fieldValue}>Home</span>
                    </div>
                    <div className={`${styles.passField} ${styles.passFieldWide}`}>
                      <span className={styles.fieldLabel}>To / destination</span>
                      <Link prefetch={false} className={styles.passTo} href={`/guides/${featured.slug}?month=${month}`} data-feature-link>
                        <strong data-feature-title>{featured.title}</strong>
                        <small>{featured.subtitle}</small>
                        <span className={styles.passArrow}>Explore the guide ↗</span>
                      </Link>
                    </div>
                    <div className={styles.passField}>
                      <span className={styles.fieldLabel}>Travel month</span>
                      <span className={styles.passMonth} data-ticket-month>{MONTH_NAMES[month - 1]}</span>
                    </div>
                  </div>

                  <p className={styles.passNote}>{MONTH_LINES[month - 1]}</p>

                  <div className={styles.passMeta} aria-hidden="true">
                    <span>Gate {String(month).padStart(2, '0')}</span>
                    <span>Seat window</span>
                    <span>Passenger you</span>
                  </div>

                  <div className={styles.barcode} aria-hidden="true" />
                </div>
                <div className={styles.stub} data-ticket-tearoff>
                  <span className={styles.stubLabel}>Gate</span>
                  <span className={styles.stubNum} aria-hidden="true">{String(month).padStart(2, '0')}</span>
                  <span className={styles.stubNote}>Not a booking</span>
                </div>
                <div className={styles.passFoot}>
                  <span>Editorial travel inspiration</span>
                  <span>Confirm routes and costs before you travel</span>
                </div>
              </div>
            </div>
          </section>

          <div className={styles.calendarBand} data-calendar-band>
            <section className={styles.rail} aria-labelledby="month-picker">
            <div className={styles.railInner}>
              <div className={styles.railHead}>
                <h2 id="month-picker" tabIndex={-1} className={styles.railTitle}>When could you go?</h2>
                <p className={styles.railSub}>Your departure point is a month, not an airport.</p>
              </div>

              <div className={styles.months} role="group" aria-label="Choose your travel month" ref={monthsRef}>
                {previews.map((guide, index) => (
                  <button
                    key={guide.id}
                    type="button"
                    className={`${styles.month} ${month === index + 1 ? styles.monthActive : ''}`.trim()}
                    data-month={index + 1}
                    data-preview-id={guide.id}
                    aria-label={MONTH_NAMES[index]}
                    aria-description={`Preview destination: ${guide.title}`}
                    aria-pressed={month === index + 1}
                    aria-controls="seasonal-results"
                    title={`${MONTH_NAMES[index]} · ${guide.title}`}
                    onClick={() => chooseMonth(index + 1)}
                  >
                    <span className={styles.monthPhoto} aria-hidden="true">
                      <Image src={discoveryImage(guide.image, 480)} alt="" fill loading="lazy"
                        sizes="(max-width: 720px) 84px, (max-width: 1080px) 16vw, 8vw" />
                    </span>
                    <span className={styles.monthNum} aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                    <span className={styles.monthName} aria-hidden="true">{MONTH_NAMES[index]}</span>
                    <span className={styles.monthPlace} aria-hidden="true">{guide.title}</span>
                  </button>
                ))}
              </div>

              <div className={styles.railFoot}>
                <span>Editorial month windows. Not live travel conditions.</span>
                <button ref={approachButton} className={styles.approachLink} type="button" data-method
                  onClick={() => dialog.current?.showModal()}>Our approach ↗</button>
              </div>
              <noscript>
                <p className={styles.railFoot}>
                  Month selection needs JavaScript. <a href="/guides">Browse all destination guides instead ↗</a>
                </p>
              </noscript>
            </div>
            </section>
          </div>

          <section className={styles.below} id="seasonal-results" aria-labelledby="results-title">
            <div className={styles.resultsWrap}>
              <div className={styles.resultsHeading}>
                <div>
                  <p className={styles.resultsEyebrow}>Your seasonal shortlist</p>
                  <h2 id="results-title" className={styles.resultsTitle}>
                    Six places that suit <em data-selected-month>{MONTH_NAMES[month - 1]}</em>
                  </h2>
                </div>
                <div className={styles.resultsMeta}>
                  <p><strong>Six selections</strong> from <strong data-count>{total}</strong> matching guides.</p>
                  <p>A starting point, not a ranking.</p>
                </div>
              </div>

              <div className={styles.results} data-results>
                {shortlist.map((guide, index) => (
                  <article className={styles.card} key={guide.id} data-id={guide.id}>
                    <Link prefetch={false} className={styles.cardMedia} href={`/guides/${guide.slug}?month=${month}`} aria-label={`Explore ${guide.title} guide`}>
                      <span className={styles.gate} aria-hidden="true">Gate {String(index + 1).padStart(2, '0')}</span>
                      <Image src={discoveryImage(guide.image, 640)} alt={`${guide.title} — destination photograph`}
                        fill sizes="(max-width: 720px) 92vw, (max-width: 1080px) 46vw, 30vw" />
                    </Link>
                    <div className={styles.cardBody}>
                      <p className={styles.cardTag}>{guide.subtitle}</p>
                      <h3 className={styles.cardTitle}>
                        <Link prefetch={false} href={`/guides/${guide.slug}?month=${month}`}>{guide.title}</Link>
                      </h3>
                      <SeasonalReason catalog={seasonalCatalog} destinationId={guide.id} title={guide.title}
                        month={month} fallbackExcerpt={guide.excerpt} />
                      <Link prefetch={false} className={styles.readMore} href={`/guides/${guide.slug}?month=${month}`}
                        aria-label={`Read the ${guide.title} guide`}>
                        Read the guide <span aria-hidden="true">↗</span>
                      </Link>
                      <SaveDestinationButton destinationId={guide.id} title={guide.title} month={month} />
                    </div>
                  </article>
                ))}
              </div>

              <SavedDestinationsPanel guides={guides} seasonalCatalog={seasonalCatalog} />

              <p className={styles.srOnly} role="status" aria-live="polite" aria-atomic="true">
                {ready && `${MONTH_NAMES[month - 1]}: showing six of ${total} matching editorial guides. Featured destination: ${featured.title}.`}
              </p>

              <div className={styles.indexLinks}>
                <Link href={`/guides?month=${month}`}>All destination guides ↗</Link>
                <Link href="/explore">Explore the optional map ↗</Link>
              </div>

              <div className={styles.sourceNote}>
                <p>
                  <strong>Inspiration, not a forecast.</strong> Our editorial month windows are a starting point, not independent
                  measurements of weather, crowds or prices. Some include peak season. Cards link to the published seasonal
                  guidance behind each reason and trade-off. Check the destination guide and current conditions before planning.
                </p>
                <span className={styles.smallWordmark}>A little timing. A lot of possibility.</span>
              </div>

              <section className={styles.newsletter} id="newsletter" aria-labelledby="newsletter-title">
                <div>
                  <p className={styles.newsletterEyebrow}>A little inspiration, later</p>
                  <h2 id="newsletter-title" className={styles.newsletterTitle}>Keep a little wander in your inbox.</h2>
                  <p className={styles.newsletterCopy}>Destination stories and seasonal inspiration. Subscribe if you&apos;d like to hear from us.</p>
                </div>
                <NewsletterSignup compact />
              </section>
            </div>
          </section>
        </main>

        <footer className={styles.footer}>
          <div className={styles.footerInner}>
            <div>
              <p className={styles.footerWordmark}>Lost Luggage Legend / Goldilocks Zone</p>
              <p>© {year} Lost Luggage Legend.</p>
              <p className={styles.endline}>Travel by the calendar. Stay curious.</p>
            </div>
            <nav className={styles.footerNav} aria-label="Footer">
              <Link href="/guides">All Guides</Link>
              <Link href={`/plan?month=${month}#compare-prices`}>Plan your trip</Link>
              <Link href="/privacy-policy">Privacy</Link>
              <Link href="/terms-of-service">Terms</Link>
              <Link href="/affiliate-disclosure">Affiliate disclosure</Link>
            </nav>
            <p className={styles.footerNote}>We may earn commissions from deliberate booking links, at no extra cost to you.</p>
          </div>
        </footer>

        <dialog ref={dialog} className={styles.methodDialog} aria-labelledby="method-title"
          onClose={() => approachButton.current?.focus()}
          onClick={event => {
            if (event.target !== dialog.current) return
            const rect = event.currentTarget.getBoundingClientRect()
            if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.current?.close()
          }}>
          <div className={styles.dialogContent}>
            <div className={styles.dialogTop}>
              <p className={styles.dialogEyebrow}>Behind the shortlist</p>
              <button className={styles.close} type="button" data-close aria-label="Close approach dialog" onClick={() => dialog.current?.close()}>×</button>
            </div>
            <h2 id="method-title" className={styles.dialogTitle}>A calendar for curiosity.<br />Not a crystal ball.</h2>
            <p>Goldilocks Zone starts with one question: when would you like to travel? We filter our destination guides by their editorial recommended months and present six places to explore.</p>
            <p>The featured destination and display order are editorial choices, not numerical rankings. The count includes every matching guide; the shortlist is intentionally smaller.</p>
            <p>Each card explains typical seasonal appeal and a trade-off for the selected month, with links to tourism guidance, climate references or destination specialists. A source check date records when guidance was reviewed—not when its climate observations were measured. Seasonal patterns, holidays and wildlife timing can vary from year to year.</p>
            <p className={styles.disclaimer}>These windows do not independently validate weather, crowd levels or prices. Some may include peak season. No live forecasts, comparative scores, savings guarantees or crowd feeds are used here.</p>
            <p>Photographs illustrate destinations, not conditions for a particular month. Confirm local holidays, entry requirements, conditions and costs before making plans.</p>
          </div>
        </dialog>
      </div>
    </SavedDestinationsProvider>
  )
}

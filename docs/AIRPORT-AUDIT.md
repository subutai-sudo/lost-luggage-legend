# Airport code audit — `FlightSearch.tsx`

Date: 2026-12-14 · branch `feat/redesign-20261215` · no code changed by this audit.

## Why this exists

`makeFlightUrl()` in `src/components/FlightSearch.tsx:304-307` builds the downstream
flight link:

```ts
const destIata = DEST_AIRPORTS[destId.toLowerCase()] || destId.slice(0, 3).toUpperCase()
return `https://www.kayak.com/flights/${depIata}-${destIata}/?sort=price_a`
```

The `|| destId.slice(0, 3).toUpperCase()` branch **invents an airport code** from the
first three letters of the guide's slug. A fabricated code is worse than no link: it
sends the reader to a route that does not exist, on a third-party site, with our name
behind it. It also breaks the promise the rest of the site keeps about provenance.

## Measured

| Fact | Number |
|---|---|
| Destinations in `DEST_AIRPORTS` | 23 |
| Guides in `src/data/destinationGuides.ts` | 100 |
| Guides with **no** mapping (slug becomes the "code") | **77** |
| Entries that are not a 3-letter IATA code | 1 — `maasai-mara: 'KE'` |

Examples of the fallback in the wild: `seville` → `SEV` (Seville has no airport; the
region's field is SVQ), `maasai-mara` → `KE`, and every unmapped city in the set
(`berlin`, `prague`, `warsaw`, `krakow`, `budapest`, `bucharest`, `rome`, `florence`,
`milan`, `venice`, and 67 more).

The dated builder that does exist (`ComparePricesSection.tsx:165-167`) is not used on
this path, so these links also carry no dates — they land on an undated search rather
than the month the reader chose.

## Options, with what each costs

**A. Verified table, then `null` for the rest.** Add codes only where the airport is
unambiguous (BER, PRG, WAW, KRK, BUD, OTP, FCO, FLR, MXP, VCE…), delete the `slice`
fallback, and return `null` for anything unknown. The component then renders the
"search flights" action as a search-by-city link instead of a fake route. Cost: an
afternoon of verification and a UI state that has to be designed. Risk: low, and
wrongness cannot reach a reader.

**B. Keep the fallback, constrain it.** Only fabricate when the slug is a single word
and the code plausibly exists. Cheapest, and still ships invented routes. Not
recommended.

**C. Do nothing on this path; route everyone to `/plan`.** The planner already builds
dated, code-checked URLs. Cost: an extra click between the reader and a fare, which is
exactly the friction the homepage is trying to remove.

**Recommendation: A.** It is the only option where the site never states something
untrue, and it lets the undated-link problem be fixed at the same time by passing the
selected month through to the dated builder that already exists.

## Not done in this audit

- No substitution of real codes for the 77 unmapped guides (that needs verification per
  airport, not recall).
- No change to `FlightSearch.tsx`, its tests, or the affiliate parameters.

Test that will need updating when this lands: `tests/booking.browser.test.mjs:37,40`
asserts the current `JFK-LHR/<date>` shapes. It should keep asserting real routes and
gain a case for the unknown-destination path.

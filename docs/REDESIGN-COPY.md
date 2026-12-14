# Homepage v3 — copy deck

Destination: `docs/REDESIGN-COPY.md` only. No source, test or config changes.

Featured picks are read from the branch, not invented:

- `src/lib/goldilocksDiscovery.ts` — `MONTHLY_LEADS` (the `shortlist[0]` featured guide per month)
- `src/data/destinationGuides.ts` — titles and subtitles for those twelve ids

Editorial frame: the product is a month → six places. The card is a boarding pass
into a month, not a ticket anyone can fly.

---

## 1. Hero

Ticker line, above the h1 (8 words):

    Pick a month. Meet six places to go.

Sub-line, under "Take the window seat." (20 words):

    A seasonal shortlist of six destinations for every month of the year, chosen
    by editors and written to be read.

Notes
- Both lines survive being read aloud; neither promises a price, a forecast or a booking.
- The h1, "Take the window seat.", and the link "Choose your month" are fixed by tests and stay untouched.

---

## 2. Twelve months

Keyed 1–12. Each line describes the feeling of the month, written to hold true of
almost any pleasant place in that month, so no line can rot into a false claim.

| # | Month | Featured pick | One-liner (≤9 words) |
|---|-------|---------------|----------------------|
| 1 | January | Maldives | The year opens and the horizon is empty. |
| 2 | February | Cape Town | A short month that asks to be used well. |
| 3 | March | Kyoto | The year turns quietly, and you notice it. |
| 4 | April | Marrakech | Colour comes back to the streets, and to you. |
| 5 | May | Amalfi Coast | Everything opens at once, including your itinerary. |
| 6 | June | Santorini | Evenings stretch, and nobody is in a hurry. |
| 7 | July | Bali | Days that dissolve gently into one another. |
| 8 | August | Maasai Mara | A wide-open month, best spent looking outward. |
| 9 | September | Iceland | The world quiets, and the edges come clear. |
| 10 | October | Lisbon | A gentler pace, and time left over for nothing. |
| 11 | November | Mexico City | A month for wandering with no particular plan. |
| 12 | December | Sydney | The year ends somewhere you would rather be. |

Reading order matters: the lines move from opening, through fullness, to quiet, to
closing. They never name a temperature, a crowd, a cost or a season claim.

---

## 3. Boarding pass labels

Six field labels on the pass (label / sample value, where the value is filled by the page):

| Label | Sample value |
|-------|--------------|
| FROM | Home |
| TO | Mexico City |
| MONTH | November |
| SEAT | Window |
| GATE | 11 |
| PASSENGER | You |

- `SEAT / Window` echoes the headline and is a reading seat, not an airline seat.
- `GATE` repeats the month number, so the pass and the month rail agree.
- `TO`, `MONTH` and `GATE` are all page state; nothing on the pass is typed by hand.

Tear-off stub strap line (3 words):

    Not a booking

Footnote, one line, under the tear-off:

    Editorial inspiration, not a booking — confirm routes, costs and conditions before you travel.

---

## 4. Section headings

Month rail — the h2 text and its `aria-labelledby` target stay exactly as they are:

    When could you go?

Supporting line under it:

    Your departure point is a month, not an airport.

Shortlist — h2, with the month interpolated:

    Six places that suit November

Eyebrow above it:

    Your seasonal shortlist

Saved places — h2:

    Places you kept

Empty state, beneath:

    Nothing saved yet. Save a place and it waits here.

Newsletter — h2:

    A postcard, occasionally.

Supporting line:

    Destination stories and seasonal notes, when there is something worth sending.

---

## 5. Card microcopy

Label above each card's "why this month" sentence (3 words):

    Why this month

Read-more link text (3 words), with the destination in the accessible name:

    Read the guide

Per-card `aria-label`: `Read the {destination} guide`.

---

## 6. Critique, from a design standpoint

1. A centred editorial hero over full-bleed photography is the safest possible
   travel layout, and it will read as competent rather than new within a year.
2. The boarding-pass card is the most dated element: tear-off stubs, barcodes and
   monospaced field labels peaked as a travel trope and now signal "template".
3. "Take the window seat" plus an aircraft-window frame is a strong, specific idea;
   the ticket underneath competes with it rather than supporting it.
4. Rounded cards, uppercase micro-labels and arrow glyphs are the clichés to watch —
   they are the furniture of every destination list published since 2019.
5. A twelve-cell month rail with photographs risks becoming a contact sheet; the
   month names, set plainly, would carry more weight than another twelve images.
6. What I would insist on: the pass must change meaningfully with the month — the
   destination, the gate, the stub line — because a ticket that is decoration is the
   fastest way to make the whole page feel like a costume.

---

## House rules check

- British spelling, sentence case, no exclamation marks.
- No prices, no "live" claims, no urgency, no forecasts, no weather facts.
- None of the five banned marketing words appears anywhere in the deck above.
- Every line reads cleanly aloud; the footnote keeps the editorial claim honest.

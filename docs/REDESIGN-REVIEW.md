# REDESIGN REVIEW — home v3

Reviewed as it exists on disk at `feat/redesign-20261215`:

- `src/components/HomeV3.module.css` (869 lines)
- `src/components/GoldilocksHome.tsx` (342 lines)
- context only: `src/lib/goldilocksDiscovery.ts`, `docs/REDESIGN-COPY.md`

No source files were modified. This document is the only output.

All ratios below were computed from the literal hex/alpha values in the CSS —
sRGB relative luminance per WCAG 2.x, `(L1+0.05)/(L2+0.05)` — not estimated.
Semi-transparent colours (footer text, newsletter eyebrow, hero scrim) were
alpha-composited onto their background first, then measured.

Thresholds used:

- **AA normal** ≥ 4.5:1 — all text below 24px regular, or below ~18.66px bold.
- **AA large** ≥ 3.0:1 — ≥24px regular, or ≥~18.66px bold/600+.

Almost every label on this page is 0.54–0.72rem, so "large" only rescues the
hero headline, the pass destination name, the pass month and the stub number.

---

## 1. Contrast

### 1.1 Method and the one assumption that matters

The hero sits on a photograph, so its ratios are not a single number — they
depend on how bright the pixel under the text is. I modelled the two scrim
gradients from their stops (`HomeV3.module.css:97–101`) at their real
positions over a **pure white photo pixel**, which is the worst case the
design permits. Nothing darker can be worse.

Modelled horizontal gradient (96deg, left→right): 0.80 → 0.46 (32%) → 0.14
(60%) → 0.05. Vertical: 0.55 → 0.12 (34%) → 0.52 (74%) → 0.94.
Combined alpha at a point = `1-(1-h)(1-v)`, composited over `#ffffff`.

This is a model, not a screenshot. It is deliberately pessimistic: real
photographs photographed under a sky are rarely pure white across the whole
headline box. Where a row fails only at the extreme right of its own text box,
I say so rather than calling it a flat failure.

### 1.2 Hero

| Element | Text | Effective background | Ratio | AA normal | AA large |
|---|---|---|---|---|---|
| h1, left edge of headline | `#fdfaf4` | `#313437` (a=.836) | **12.04** | pass | pass |
| h1, middle of headline | `#fdfaf4` | `#5d5f62` (a=.657) | **6.14** | pass | pass |
| h1, right end of headline (x≈620px/1440) | `#fdfaf4` | `#6b6d70` (a=.600) | **4.98** | pass | pass |
| h1, absolute right edge of its grid box | `#fdfaf4` | `#818385` (a=.511) | **3.66** | fail | pass |
| h1 `<em>` (peach), left | `#ffd9b8` | `#313437` | **9.48** | pass | pass |
| h1 `<em>`, right end of headline | `#ffd9b8` | `#6b6d70` | **3.92** | fail | pass |
| h1 `<em>`, absolute right edge of box | `#ffd9b8` | `#818385` | **2.88** | fail | **fail** |
| sub (0.88 cream → `#edeae5`), left | `rgba(253,250,244,.88)` | `#2e3135` | **10.07** | pass | — |
| sub, right edge of its 30rem box | `rgba(253,250,244,.88)` | `#606265` | **4.98** | pass | — |
| eyebrow on its own chip | `rgba(253,250,244,.85)` | `#181c20` chip over scrim | **12.12** | pass | — |
| eyebrow chip, right extreme | same | `#54575a` | **5.59** | pass | — |
| nav links | `rgba(253,250,244,.94)` | `#494c4f` (glass .74 over white) | **7.57** | pass | — |
| nav buttons | `rgba(253,250,244,.90)` | `#494c4f` | **7.11** | pass | — |
| "Choose your month" CTA | `#12171c` on `#fdfaf4` | — | **17.30** | pass | pass |
| mobile (<720px) h1 | `#fdfaf4` | `#575a5c` (a=.68) | **6.68** | pass | pass |
| mobile h1 `<em>` | `#ffd9b8` | `#575a5c` | **5.26** | pass | pass |
| mobile sub | `rgba(253,250,244,.88)` | `#575a5c` | **5.63** | pass | — |

**Verdict:** the headline and sub pass at every position the text realistically
occupies. The only failure is the peach `<em>` at 2.88:1 in the extreme
top-right corner of the h1 grid box — where "window seat." would have to run
the full 640px of its column into the thinnest part of both gradients to land.
`text-wrap: balance` keeps that line short, so I would not call this a live
defect; I would call it the one place where a very bright photo could bite.
The 0.94/0.88 alpha values are what buy the margin, and they are correct.

### 1.3 Boarding pass (on `#fdfaf4`)

| Element | Text | Ratio | AA normal | AA large |
|---|---|---|---|---|
| passTop ("LLL / Goldilocks", "Destination edition") 9.6px | `#6b5540` | **6.72** | pass | — |
| fieldLabel ("From", "To / destination", "Travel month") 9.3px | `#8a7c6a` | **3.90** | **fail** | — |
| passMeta ("Gate 03", "Seat window", "Passenger you") 9.3px | `#8a7c6a` | **3.90** | **fail** | — |
| passNote (month line) 15px italic | `#4a3f34` | **9.82** | pass | — |
| passTo `<small>` (subtitle) 12.5px | `#5f6b73` | **5.25** | pass | — |
| passTo `<strong>` (destination) 23–30px/600 | `#12171c` | **17.30** | pass | pass |
| passMonth 23px/600 | `#12171c` | **17.30** | pass | pass |
| passFoot 10px | `#6f6455` | **5.55** | pass | — |
| stubLabel 8.6px on `#f4ecdd` | `#8a7c6a` | **3.46** | **fail** | — |
| stubNote 8.6px on `#f4ecdd` | `#6b5540` | **5.97** | pass | — |
| stubNum 32px on `#f4ecdd` | `#12171c` | **15.35** | pass | pass |
| stub simulation `#12171c` bars on `#f4ecdd` | — | **15.35** | non-text pass | — |

`#8a7c6a` is the one weak tone in the pass: 3.90 on cream and 3.46 on the
stub's tan. It carries all six field labels plus the gate/meta line, i.e. the
structure of the joke.

### 1.4 Month rail (on `var(--paper)` `#fbf7f0`)

| Element | Ratio | AA normal | AA large |
|---|---|---|---|
| rail h2 `--ink` | **17.32** | pass | pass |
| railSub `--muted` | **5.49** | pass | — |
| monthNum 9.6px `--muted` | **5.49** | pass | — |
| monthName 13.4px/600 `--ink` | **17.32** | pass | — |
| monthPlace 11.5px `--muted` | **5.49** | pass | — |
| **active** monthNum `var(--sun)` 9.6px | **3.22** | **fail** | — |
| active monthName `var(--sun-deep)` | **4.22** | **fail** (by 0.28) | — |
| railFoot `--muted` | **5.49** | pass | — |
| "Our approach" `--ink` | **17.32** | pass | pass |

The selected state is the only failing text in the rail, and it is the state
that matters most: the chosen month's number drops from 5.49 to **3.22** and
its name from 17.32 to **4.22**. Both are small text (9.6px and 13.4px).

The `:focus-visible` ring `2px solid var(--sun)` at offset 4 measures
**3.22** against paper — that passes the 3:1 non-text requirement.

### 1.5 Cards

| Element | Background | Ratio | AA normal | AA large |
|---|---|---|---|---|
| cardTag `var(--brass)` `#b8894a`, 10.6px/600 | `var(--surface)` `#ffffff` | **3.13** | **fail** | — |
| cardTag `var(--brass)` (if ever on paper) | `#fbf7f0` | **2.93** | **fail** | — |
| cardTitle `--ink` | `#ffffff` | **18.50** | pass | pass |
| `.why` body `--muted` | `#ffffff` | **5.86** | pass | — |
| "Read the guide" `--ink` | `#ffffff` | **18.50** | pass | — |
| gate chip `#fdfaf4` on `rgba(10,14,18,.7)` over white photo | `#545659` | **7.05** | pass | pass |
| sourceNote `--muted` | `#fbf7f0` | **5.49** | pass | — |
| smallWordmark `var(--brass)` | `#fbf7f0` | **2.93** | **fail** | — |

`--brass` `#b8894a` is the single worst text colour on the page: **2.93:1** on
paper and **3.13:1** on white. It fails AA normal in both places and fails AA
large as well (needs 3.0). It is used for the card category line on every card
and for the closing wordmark.

### 1.6 Newsletter (on `var(--sea)` `#17414f` with a sun radial up to .34)

The radial `rgba(224,102,43,.34)` peaks top-right; where it lands fully it
composites the panel to `#5b4e43`. Both readings are given.

| Element | Plain sea | At the tinted corner | AA normal |
|---|---|---|---|
| newsletterEyebrow `rgba(253,250,244,.72)` 10.2px | **6.33** | **4.94** | pass both |
| newsletterTitle `#fdfaf4` | **10.58** | — | pass |
| newsletterCopy `rgba(253,250,244,.80)` 15px | **7.41** | **5.66** | pass both |

No failures. The eyebrow's 0.72 alpha is the thinnest margin on the page that
still passes; it holds because the gradient's hot spot is on the far side from
the copy.

### 1.7 Footer (on `#0d1216`)

| Element | Ratio | AA normal |
|---|---|---|
| body `rgba(253,250,244,.70)` | **9.11** | pass |
| footerNav links `.78` | **11.13** | pass |
| footerWordmark `.90` | **14.66** | pass |
| endline `.92` | **15.31** | pass |
| footerNote `.55` (affiliate disclosure, 11.5px) | **6.00** | pass |

The affiliate disclosure — the sentence most likely to be read by someone who
needs it — is the lightest thing in the footer at 0.55 alpha and still clears
AA by a wide margin. No change needed.

### 1.8 Dark theme

| Pair | Ratio | AA normal |
|---|---|---|
| `--ink` on `--paper` | **16.82** | pass |
| `--muted` on `--paper` | **7.73** | pass |
| `--muted` on `--surface` | **7.19** | pass |
| `--brass` on `--surface` | **7.68** | pass |
| `--brass` on `--paper` | **8.26** | pass |
| `--sun` on `--paper` (active monthNum) | **7.77** | pass |
| `--sun-deep` on `--paper` | **9.43** | pass |
| `--ink` on `--surface` | **15.64** | pass |

**The dark theme has no contrast failures.** Every pair is above 7:1, and the
brass/sun values that fail in light mode are swapped for lighter tones
(`#cfa267`, `#f08a57`, `#ff9d6d`) that pass comfortably. If the light-theme
brass is darkened per change 1 below, the dark override at line 28 must stay
as it is.

### 1.9 Failures, worst first

| Rank | Ratio | Where | Line |
|---|---|---|---|
| 1 | **2.93** | `.smallWordmark` `--brass` on paper | `HomeV3.module.css:680` |
| 2 | **3.13** | `.cardTag` `--brass` on surface | `:617` |
| 3 | **3.22** | `.monthActive .monthNum` `--sun` on paper | `:486` |
| 4 | **3.46** | `.stubLabel` `#8a7c6a` on `#f4ecdd` | `:356` |
| 5 | **3.90** | `.fieldLabel` / `.passMeta` `#8a7c6a` on cream | `:267`, `:259` |
| 6 | **4.22** | `.monthActive .monthName`, `.resultsEyebrow` `--sun-deep` on paper | `:487`, `:533` |
| — | 2.88 (modelled) | hero `<em>` at the h1 box's extreme corner | `:172` |

Everything else on the page clears 4.5, most of it by a factor of two.

---

## 2. Semantics and keyboard

**Reading order.** DOM order is: skip link → `main` → hero `section` → `nav`
(inside the hero section) → hero image `alt` → eyebrow → h1 → sub → "Choose
your month" → the boarding pass → rail h2 → 12 month buttons → rail foot →
results section → cards → live region → index links → source note →
newsletter → footer. The hero's visual layout (intro left, pass right) matches
the DOM, so tab order and reading order agree. The nav being *inside* the hero
section is unusual but valid, and it is the first landmark a screen reader
reaches after the skip link. **Nothing wrong here.**

**The skip link.** `Skip to month picker` → `#month-picker`, which is the rail
`h2` with `tabIndex={-1}` (`GoldilocksHome.tsx:89`, `:186`). The name matches
what it does. There is no "skip to main content" escape, but the hero is short
and the target is the page's primary control, so this is a reasonable single
skip. **Nothing wrong.**

**The pass link out of context.** Its accessible name is the concatenation of
`<strong>{title}</strong>`, `<small>{subtitle}</small>` and `Open the guide ↗`
— e.g. *"Kyoto, Japan's quiet season? Open the guide ↗"*. In a link list that
reads as a destination plus an action, which is exactly what it is. **Passes.**

**The pass value.** `HomeV3.module.css` defines **no `.fieldValue` rule**, and
`GoldilocksHome.tsx:144` is the only place it appears in `src`. CSS Modules
resolves `styles.fieldValue` to `undefined`, React omits the attribute
entirely, so the word "Home" renders with inherited body styling and no label
treatment — it neither matches the field-label typography nor reads as a
value. Combined with the copy itself ("From: Home" is a placeholder, not
information), this is a real, if small, defect: `GoldilocksHome.tsx:142–145`.

**Month rail button names.** Each button's accessible name is
`aria-label={MONTH_NAMES[index]}` — *"March"*. Everything visible inside the
button (`.monthNum`, `.monthName`, `.monthPlace`, and the photo) is
`aria-hidden` (`:205–211`). The consequences:

- The name alone is fine in context: the group is labelled "Choose your travel
  month" and `aria-pressed` gives state, so a screen reader hears *"March,
  toggle button, pressed"*.
- The preview destination that sighted users read under each month is carried
  only by `aria-description` (`:199`). That attribute is ARIA 1.3 and is not
  supported by all screen reader / browser combinations; where it is ignored,
  the destination name is **not available at all**, because the visible span is
  `aria-hidden`. So screen reader users can be told less than sighted users see.
- `aria-pressed` on twelve siblings is technically correct but semantically
  reads as twelve independent toggles rather than one-of-twelve selection
  (a radio group or `aria-current`). A user *can* press more than one from the
  AT's point of view; the UI simply does not honour it.

`aria-controls="seasonal-results"` points at a real element (`:201` →
`:229`). **That part is correct.**

**Focus-visible coverage.** Only one rule exists in this module:
`.month:focus-visible { outline: 2px solid var(--sun); outline-offset: 4px }`
(`:441`). Nothing in `HomeV3.module.css` sets `outline: none`, so every other
control keeps its UA focus ring: `.jump`, `.passTo`, `.approachLink`,
`.indexLinks a`, `.footerNav a`, `.readMore`, and the card's media link. That
is not a failure — a default ring on cream is visible.

One place is genuinely weak: `.card { overflow: hidden }` (`:565`) clips the
descendant link's outline. `.cardMedia` is the link and sits flush at the
card's top/left/right edges, so the ring is cut off on three sides, and the
only intended cue is `:focus-within { border-color: var(--sun) }` (`:574`) —
a 1px border changing from `#e5ded2` to `#e0662b`, which is **2.57:1** between
the two states. The new border does clear 3:1 against both the card surface
(3.44) and the paper behind it (3.22), so it is not a WCAG 1.4.11 failure;
it is a weak cue by design.

**The live region still works.** `role="status" aria-live="polite"
aria-atomic="true"` (`:271–273`) renders
*"{Month}: showing six of {total} matching editorial guides. Featured
destination: {title}."* once `ready` flips true, and re-announces on every
month change. Month and featured destination are both in the string. The
region exists in the DOM before its content is populated, which is the thing
that usually breaks live regions. **Correct as written.**

**Dialog.** Native `<dialog>` with `showModal()`, `aria-labelledby="method-title"`,
backdrop-click close and focus restored to the trigger on close (`:218–219`,
`:319–325`). **Nothing wrong.**

### 2.1 Honesty of the ticket furniture

`Gate {month}`, `Seat window`, `Passenger you` (`:162–166`) are exposed to
assistive technology, while the matching stub number is `aria-hidden`
(`:172`). "Gate 03" is not a claim about a destination, but it is invented
data spoken in the same breath as the real travel month — the only place on
the page where a fabricated value reaches a screen reader user. One line to
fix: mark the `.passMeta` block `aria-hidden` like the barcode, or move
"Not a booking" up beside it.

---

## 3. Honesty

**No string on this page claims a price, a live condition, a forecast, a
ranking or a guarantee.** I read every literal string in
`GoldilocksHome.tsx:19–32` and `:86–341` looking for one, and did not find
one. The page instead spends copy refusing those claims:

> "A starting point, not a ranking." — `:240`
> "Editorial month windows. Not live travel conditions." — `:217`
> "**Inspiration, not a forecast.** Our editorial month windows are a starting
> point, not independent measurements of weather, crowds or prices." — `:282`
> "Not a booking" — `:173`
> "Confirm routes and costs before you travel" — `:177`
> "No live forecasts, comparative scores, savings guarantees or crowd feeds
> are used here." — `:335`
> "These windows do not independently validate weather, crowd levels or
> prices." — `:335`

The numeric claims check out structurally rather than by luck:

- "Six places", "Meet six places to go", "Six selections", "showing six of":
  `getMonthSelection` throws unless the shortlist is exactly six unique ids
  (`goldilocksDiscovery.ts:49`), so these cannot drift.
- "six of **{total}**": `total` counts guides whose `months` include the
  selected month, and all six shortlist members are validated against that
  same filter (`:54`), so `total >= 6` always holds.

The only invented data is the ticket furniture ("Gate 03", "Seat window",
"Passenger you"), covered in 2.1 above. It is not a claim about the world, and
the card's own gate chip is correctly `aria-hidden`.

**Copy deck conformance.** The twelve `MONTH_LINES` (`:19–32`) match the deck
in `docs/REDESIGN-COPY.md` row for row. The deck specifies `SEAT / Window`;
the markup ships `Seat window` as one of three equal `.passMeta` spans — a
case change only, and the deck's own note explains the phrase is meant to echo
the headline.

---

## 4. Three changes, worst first

### 1. Darken `--brass` in the light theme — 2.93:1, the worst ratio on the page

`HomeV3.module.css:11` — `--brass: #b8894a`. Used at `:617` (`.cardTag`,
every card's category line) and `:680` (`.smallWordmark`).

Measured: **3.13** on `--surface` `#ffffff`, **2.93** on `--paper` `#fbf7f0`.
Both fail AA normal and the 2.93 fails AA large too.

```css
--brass: #8a6432;   /* 4.98 on paper · 5.32 on white · 4.53 on stub tan */
```

Leave the dark override at `:28` (`#cfa267`, 7.68 on surface) untouched — it
already passes.

### 2. Replace the ochre label tone `#8a7c6a` — 3.46:1 / 3.90:1

`HomeV3.module.css:356` (`.stubLabel`), `:267` (`.fieldLabel`), `:259`
(`.passMeta`).

Measured: **3.90** on `#fdfaf4`, **3.46** on `#f4ecdd`. That is all six pass
field labels, the gate/seat/passenger line and the stub's "Gate" caption.

```css
color: #6b5540;   /* 6.72 on cream · 5.97 on stub tan */
```

`#6b5540` is already in the pass, on `.passTop` and `.stubNote`, and measures
6.72/5.97. No new colour enters the palette; the labels just stop being
lighter than the content they label.

### 3. Move the selected-month state off `--sun` and darken `--sun-deep` — 3.22:1 / 4.22:1

`HomeV3.module.css:486` (`.monthActive .monthNum { color: var(--sun) }`) and
`:487` (`.monthActive .monthName { color: var(--sun-deep) }`); the shared
value is at `:10`.

Measured: **3.22** for the number, **4.22** for the name on `#fbf7f0`, both
small text. `--sun-deep` is also `.resultsEyebrow` (`:533`) at 4.22 on paper.

```css
/* :10 */
--sun-deep: #b14a1c;   /* 5.09 on paper · 5.43 on white · 5.21 on cream */

/* :486 */
.monthActive .monthNum { color: var(--sun-deep); }
```

Keep `--sun` `#e0662b` for the non-text uses: the 2px focus ring and the
active photo ring both need only 3:1 and measure 3.22 — swapping those would
cost the accent its warmth for nothing. `--sun-deep` is only ever text.

---

## 5. What is clean

Saying so plainly, because a review that finds something everywhere is not
being read carefully:

- The **newsletter panel** has no contrast failure at any point on its
  gradient, including the sun-tinted corner (worst 4.94).
- The **footer** has no contrast failure; even the 0.55-alpha disclosure is
  6.00.
- The **dark theme** has no contrast failure anywhere (worst 7.19).
- The **hero headline and sub** pass at every position the text can actually
  occupy, with the single modelled exception noted in 1.2.
- **Live region, skip link, `aria-controls`, dialog semantics, reduced-motion
  handling** (`:865–869`) and the **focus ring on the month rail** are all
  correct as written.
- **No honesty problem** in the copy: no price, live-condition, forecast,
  ranking or guarantee claim appears anywhere on the page, and the counts are
  structurally guaranteed rather than asserted.

Two things this review did not do: no rendered-browser measurement of the hero
(the 1.2 figures are a model of the declared gradient stops against a white
photo pixel, so a bright-photo screenshot is the right confirmation), and no
audit of the neighbouring components the page mounts (`Navbar`,
`NewsletterSignup`, `SeasonalReason`, `SavedDestinations`), which have their
own stylesheets and were out of scope for this pass.

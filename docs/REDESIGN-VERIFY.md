# Homepage verification — feat/redesign-20261215 · live worktree

**Fix first.** Focus assertions and hero stability still failed in the follow-up, and the ticket disclosure changed. Keep the functional checks; get explicit design-owner decisions on the window and rail contracts before changing any expectations.

## Scope and execution

Working directory: `/Users/subutai/projects/lll-redesign`. The worktree advanced from dirty `20f216b` to `46f745d` during verification. I stopped the mixed browser run and restarted all six files. The restart covered all 190 cases but spanned changes up to 8d8b6c5. A follow-up also encountered live edits, including removal of a requested test. Neither run certifies an immutable revision. I did not change application code or tests, commit, push, or deploy. The concurrent commit includes the one-line lint change.

- `npm run typecheck` → 0, no diagnostics. `npm run typecheck -- --incremental false` on 46f745d, 8d8b6c5 and the final observed worktree → 0, no diagnostics. `git restore --worktree -- tsconfig.tsbuildinfo` undid only the compiler cache delta (clean before typecheck, no staged changes).
- `node --test tests/goldilocks-core.test.mjs tests/seasonal-shortlist.test.mjs tests/travel-design.test.mjs tests/bookingDates.test.mjs tests/trip-context.test.mjs` → initially 105 passed, 1 failed; rerun **104 passed, 2 failed**, 0 skipped/cancelled/todo. `node --test tests/travel-design.test.mjs` isolated both failures (2 passed, 2 failed on final run). TAP was filtered with awk for totals, messages and stack locations.
- **(a) travel-design.test.mjs:63** “aviation home retains twelve native month buttons, six guide/save pairs, source notes and month URLs” → :71 `The input did not match the regular expression /Editorial travel inspiration/.` Ticket now says “Editorial inspiration”. “Not a booking” remains visually but is split by `<br />`; :72 is not reached. The month and conditions disclosure is separate.
- **(b) travel-design.test.mjs:88** “scoped theme and native-control contracts include dark forms, focus and reduced motion” → :90 `ENOENT: no such file or directory, open '/Users/subutai/projects/lll-redesign/src/components/GoldilocksHome.module.css'`. The commit deleted the stylesheet. The owner should map the same coverage to HomeV3, not drop the checks.

## Browser run

`playwright.config.mjs` has no webServer. BROWSER_BASE_URL overrides localhost:3001. `lsof -nP -iTCP:3210 -sTCP:LISTEN` found no listener. `PORT=3210 npm run dev` exited 1: “Another next dev server is already running.” First `curl -fsS -o /dev/null -w '%{http_code}\n' http://localhost:3210/` returned 000. `lsof -nP -iTCP:3100 -sTCP:LISTEN` confirmed PID 45728 in this worktree; `curl -fsS http://localhost:3100/` piped to Node confirmed both new ticket markers. Rather than kill another agent’s server or disable the Next lock, I started this localhost-only TCP relay (not a second Next process):

```sh
node -e 'const net=require("node:net");net.createServer(a=>{const b=net.connect(3100,"localhost");a.on("error",()=>b.destroy());b.on("error",()=>a.destroy());a.pipe(b).pipe(a)}).listen(3210,"localhost")'
```

The repeated curl returned 200. The relay preserves the localhost Host header and WebSockets. The first run used `BROWSER_BASE_URL=http://localhost:3210 npm run test:browser --` with the six paths below and `--output="$TMPDIR/lll-verify-a5fe06" --trace=off --reporter=list`; aborted after HEAD changed. `--list` with the same URL and six files found 190 cases. Full restart (list output counted with awk, failure contexts read from the isolated output directory with Python):

```sh
BROWSER_BASE_URL=http://localhost:3210 npx --no-install playwright test tests/{hero-layout,window-seat-hero,goldilocks,design-editions,accessibility-surfaces,seasonal-shortlist}.browser.test.mjs --output="$TMPDIR/lll-verify-46f745d" --trace=off --reporter=list
```

The relay was killed via process manager; `lsof -nP -iTCP:3210 -sTCP:LISTEN` confirmed no listener. PID 45728 predates verification and was left alone. Follow-up command:

```sh
BROWSER_BASE_URL=http://localhost:3100 npx --no-install playwright test tests/{hero-layout,window-seat-hero,goldilocks,design-editions,accessibility-surfaces,seasonal-shortlist}.browser.test.mjs --output="$TMPDIR/lll-verify-8d8b6c5" --trace=off --reporter=list
```

| tests/*.browser.test.mjs | Complete pass/fail | Follow-up pass/fail/not run |
|---|---:|---:|
| hero-layout | 8/0 | 8/0/0 |
| window-seat-hero | 0/20 | 0/2/18 |
| goldilocks | 33/21 | 52/2/0 |
| design-editions | 40/16 | 42/14/0 |
| accessibility-surfaces | 16/12 | 16/12/0 |
| seasonal-shortlist | 24/0 | 24/0/0 |
| **Total** | **121/69 (8.3m)** | **142/30/18 (7.1m)** |

Both exited 1. `git diff -U0 46f745d HEAD -- src/components/GoldilocksHome.tsx src/components/HomeV3.module.css`, `git diff --stat 8d8b6c5 -- tests src`, `git diff -U0 8d8b6c5 -- src/components/GoldilocksHome.tsx` and `git status -sb` showed changing colors, month labels, a new flight path and a staged deletion of window-seat-hero alongside untracked hero-composition. `BROWSER_BASE_URL=http://localhost:3100 npx --no-install playwright test tests/window-seat-hero.browser.test.mjs --list` → `Error: No tests found.` The two follow-up window failures have no assertion contexts; the aggregate reporter retained counts only. Likely file-load failures after removal, not evidence that 18 cases improved. I did not restore, replace or edit any test. Re-run on a frozen checkout after the owner resolves the test contract.

## Diagnosis key

- A1 (a): Redesign removed explicit solid focus styles for the shortlist link and photo CTA. Light eyebrow contrast also failed in the complete run, not in the follow-up. Do not infer that the later focus assertions passed.
- A2 (a): The named calendar section became a div. The ancestor locator times out before focus checks. A separate `node -e` Playwright Chromium probe at localhost:3210/?month=10 (390×844, Tab then focus October) measured a 2px solid ring, not the required 3px. Computed foreground/background RGB ratios via Python were 3.22 light and 7.77 dark. Enter on January updated the URL to `?month=1`, Maldives and six cards: hydration worked.
- A3 (a): The modal close control measured 34px and the Our approach trigger was under 19px high against a 44px contract. These failures did not recur in the follow-up.
- A4 (a): `BROWSER_BASE_URL=http://localhost:3210 npx --no-install playwright test tests/goldilocks.browser.test.mjs --project=desktop-chromium -g 'initial hero and six' --output="$TMPDIR/lll-verify-decode" --trace=off` → 1 failed at :175, `locator.scrollIntoViewIfNeeded: Element is not attached to the DOM` after repeated `element is not stable`. A separate `node -e` Chromium probe of the same URL found naturalWidth 1280 and infinite 28s drift; width changed 1318.44→1319.96, scroll timed out at 2s. Reduced motion stopped drift and scrolling succeeded. This is not proof of broken image bytes. No suite settings were changed for the probe.
- A5 (a): The accessible name gained a destination in 8d8b6c5; the worktree subsequently reverted to month-only. The follow-up passed that check.
- B1 (b): The previous design required all 12 controls inside the viewport simultaneously. The new rail intentionally scrolls (1154px content in 390px). Distinguish offscreen controls from body overflow; require owner approval and verify reachability and unclipped labels.
- B2 (b): The first aviation motif was a small decorative plane instead of the pinned ≥32px mark. Failure precedes month interaction. A new flight path appeared mid-follow-up.
- B3 (b): The full-bleed hero removed the old windowDimmer. Lines 29–30 dereference null before the geometry checks. The owner must decide whether to retain the window specification. No complete-run browser failure was confidently pre-existing (c).

## Lint and inspection log

- `npm run lint` initially exited 1: `Invalid project directory provided, no such directory: /Users/subutai/projects/lll-redesign/lint`. `npx --no-install eslint .` exited 2: ESLint 9.39.4 found no flat config. `node -p "require.resolve('eslint-config-next/core-web-vitals')"` located the installed preset. `npx --no-install eslint --config node_modules/eslint-config-next/dist/core-web-vitals.js src --format json` reached source diagnostics; the same CLI with `. --format stylish` covered the full tree.
- `package.json:9` now runs `eslint --config node_modules/eslint-config-next/dist/core-web-vitals.js .` (one line, no extra config). `npm run lint -- --format json` and `npm run lint` with compact output: **exit 1, 20 errors, 11 warnings**. The command now works; lint is not green. **(c)** Existing source errors: refs in ComparePricesSection, state updates in effects in CurrencyProvider, GoldilockZone, Navbar, SavedDestinations and ThemeProvider, and the noscript `/guides` anchor at GoldilocksHome:223. That anchor and the :192 aria-description warning exist in 20f216b. Test files add one hooks error in browser-fixture and six module-variable errors. No rules disabled. The preset path depends on the installed Next package layout.
- Inspection commands (repeated checks grouped): `pwd`, `git status -sb`, `git rev-parse --short HEAD`, `git log -3 --oneline`, `node -v`, `npm -v` → correct branch, Node v22.22.1, npm 10.9.4. `git diff -U0 -- src/components/GoldilocksHome.tsx`, `git show HEAD:src/components/GoldilocksHome.tsx`, `git show 20f216b:src/components/GoldilocksHome.tsx`, `git diff --stat 20f216b -- src`, `git diff 20f216b HEAD -- package.json`, `git diff --stat 20f216b HEAD -- tests`, `git diff --stat -- src tests` distinguished the old named calendar section from the new div rail, confirmed stylesheet deletion and unchanged tests. `git ls-files tsconfig.tsbuildinfo`, `git diff --stat -- tsconfig.tsbuildinfo`, `git diff --cached --stat -- tsconfig.tsbuildinfo` confirmed the tracked cache delta; `git diff --check -- package.json` clean. `node -p "require.resolve('next/dist/server/lib/start-server')"` resolved locally. An initial combined port/HEAD/lint probe was blocked before execution; individual checks above succeeded.
- `teambus inbox --agent codex --json`, `teambus read --agent codex --id 20261214T094047Z-a5fe06 --json` selected the requested thread. No unrelated task was acknowledged.

## Complete run: all 69 failures

C = desktop-chromium; W = iphone-webkit. Identical messages grouped by case.

### accessibility-surfaces.browser.test.mjs

- A2 · C/W · dark surface accessibility >> calendar keeps a contrasting focus ring on its dark band — `Test timeout of 45000ms exceeded.; Error: locator.evaluate: Test timeout of 45000ms exceeded. Call log: - waiting for locator('button[data-month="10"]').locator('xpath=ancestor::section[1]')`
- A1 · C/W · dark surface accessibility >> photo-scene focus uses a contrasting two-tone indicator without changing geometry — `Error: expect(received).toBe(expected) // Object.is equality Expected: "solid" Received: "auto"`
- A1 · C/W · dark surface accessibility >> shortlist eyebrow and ordinary title focus contrast use the actual paper surface — `Error: expect(received).toBe(expected) // Object.is equality Expected: "solid" Received: "auto"`
- A2 · C/W · light surface accessibility >> calendar keeps a contrasting focus ring on its dark band — `Test timeout of 45000ms exceeded.; Error: locator.evaluate: Test timeout of 45000ms exceeded. Call log: - waiting for locator('button[data-month="10"]').locator('xpath=ancestor::section[1]')`
- A1 · C/W · light surface accessibility >> photo-scene focus uses a contrasting two-tone indicator without changing geometry — `Error: expect(received).toBe(expected) // Object.is equality Expected: "solid" Received: "auto"`
- A1 · C/W · light surface accessibility >> shortlist eyebrow and ordinary title focus contrast use the actual paper surface — `Error: shortlist eyebrow: ordinary text contrast expect(received).toBeGreaterThanOrEqual(expected) Expected: >= 4.5 Received: 4.224247879222224; Error: expect(received).toBe(expected) // Object.is equality Expected: "solid" Received: "auto"`

### design-editions.browser.test.mjs

- B2 · C/W · 1440px dark: aviation home retains a separate interactive month band — `Error: expect(received).toBeGreaterThanOrEqual(expected) Expected: >= 32 Received: 20`
- B2 · C/W · 1440px light: aviation home retains a separate interactive month band — `Error: expect(received).toBeGreaterThanOrEqual(expected) Expected: >= 32 Received: 20`
- B2 · C/W · 320px dark: aviation home retains a separate interactive month band — `Error: expect(received).toBeGreaterThanOrEqual(expected) Expected: >= 32 Received: 16.8125`
- B2 · C/W · 320px light: aviation home retains a separate interactive month band — `Error: expect(received).toBeGreaterThanOrEqual(expected) Expected: >= 32 Received: 16.8125`
- B2 · C/W · 390px dark: aviation home retains a separate interactive month band — `Error: expect(received).toBeGreaterThanOrEqual(expected) Expected: >= 32 Received: 20`
- B2 · C/W · 390px light: aviation home retains a separate interactive month band — `Error: expect(received).toBeGreaterThanOrEqual(expected) Expected: >= 32 Received: 20`
- B2 · C/W · 768px dark: aviation home retains a separate interactive month band — `Error: expect(received).toBeGreaterThanOrEqual(expected) Expected: >= 32 Received: 20`
- B2 · C/W · 768px light: aviation home retains a separate interactive month band — `Error: expect(received).toBeGreaterThanOrEqual(expected) Expected: >= 32 Received: 20`

### goldilocks.browser.test.mjs

- A3 · C/W · dark layout >> 1440px: no horizontal overflow, unclipped month labels and 44px calendar controls — `Error: method trigger: touch height expect(received).toBeGreaterThanOrEqual(expected) Expected: >= 44 Received: 18.90625`
- B1 · C · dark layout >> 320px: no horizontal overflow, unclipped month labels and 44px calendar controls — `Error: April: right edge expect(received).toBeLessThanOrEqual(expected) Expected: <= 321 Received: 367.171875`
- B1 · W · dark layout >> 320px: no horizontal overflow, unclipped month labels and 44px calendar controls — `Error: January: left edge expect(received).toBeGreaterThanOrEqual(expected) Expected: >= -1 Received: -8`
- B1 · C/W · dark layout >> 390px: no horizontal overflow, unclipped month labels and 44px calendar controls — `Error: May: right edge expect(received).toBeLessThanOrEqual(expected) Expected: <= 391 Received: 461.5625`
- A3 · C/W · dark layout >> 768px: no horizontal overflow, unclipped month labels and 44px calendar controls — `Error: method trigger: touch height expect(received).toBeGreaterThanOrEqual(expected) Expected: >= 44 Received: 18.90625`
- A4 · C/W · initial hero and six visible shortlist photographs decode, not all 100 guides — `Test timeout of 45000ms exceeded.`
- A3 · C/W · light layout >> 1440px: no horizontal overflow, unclipped month labels and 44px calendar controls — `Error: method trigger: touch height expect(received).toBeGreaterThanOrEqual(expected) Expected: >= 44 Received: 18.90625`
- B1 · C · light layout >> 320px: no horizontal overflow, unclipped month labels and 44px calendar controls — `Error: April: right edge expect(received).toBeLessThanOrEqual(expected) Expected: <= 321 Received: 367.171875`
- B1 · W · light layout >> 320px: no horizontal overflow, unclipped month labels and 44px calendar controls — `Error: January: left edge expect(received).toBeGreaterThanOrEqual(expected) Expected: >= -1 Received: -755`
- B1 · W · light layout >> 390px: no horizontal overflow, unclipped month labels and 44px calendar controls — `Error: January: left edge expect(received).toBeGreaterThanOrEqual(expected) Expected: >= -1 Received: -10`
- B1 · C · light layout >> 390px: no horizontal overflow, unclipped month labels and 44px calendar controls — `Error: January: left edge expect(received).toBeGreaterThanOrEqual(expected) Expected: >= -1 Received: -28`
- A3 · C/W · light layout >> 768px: no horizontal overflow, unclipped month labels and 44px calendar controls — `Error: method trigger: touch height expect(received).toBeGreaterThanOrEqual(expected) Expected: >= 44 Received: 18.90625`
- A3 · C/W · native month keyboard activation and modal Escape/close restore focus — `Error: expect(received).toBeGreaterThanOrEqual(expected) Expected: >= 44 Received: 34`
- A5 · W · twelve native month buttons expose full names and the approved destination photographs — `Error: expect(locator).toHaveAccessibleName(expected) failed Locator: locator('button[data-month="1"]') Expected: "January" Received: "January — Maldives" Timeout: 10000ms`

### window-seat-hero.browser.test.mjs

- B3 · C · 1024px dark: aircraft window is real, exposed, responsive and retains the paper ticket — `Error: page.evaluate: TypeError: Cannot read properties of null (reading 'getBoundingClientRect')`
- B3 · W · 1024px dark: aircraft window is real, exposed, responsive and retains the paper ticket — `Error: page.evaluate: TypeError: null is not an object (evaluating 'dimmer.getBoundingClientRect')`
- B3 · C · 1024px light: aircraft window is real, exposed, responsive and retains the paper ticket — `Error: page.evaluate: TypeError: Cannot read properties of null (reading 'getBoundingClientRect')`
- B3 · W · 1024px light: aircraft window is real, exposed, responsive and retains the paper ticket — `Error: page.evaluate: TypeError: null is not an object (evaluating 'dimmer.getBoundingClientRect')`
- B3 · C · 1440px dark: aircraft window is real, exposed, responsive and retains the paper ticket — `Error: page.evaluate: TypeError: Cannot read properties of null (reading 'getBoundingClientRect')`
- B3 · W · 1440px dark: aircraft window is real, exposed, responsive and retains the paper ticket — `Error: page.evaluate: TypeError: null is not an object (evaluating 'dimmer.getBoundingClientRect')`
- B3 · C · 1440px light: aircraft window is real, exposed, responsive and retains the paper ticket — `Error: page.evaluate: TypeError: Cannot read properties of null (reading 'getBoundingClientRect')`
- B3 · W · 1440px light: aircraft window is real, exposed, responsive and retains the paper ticket — `Error: page.evaluate: TypeError: null is not an object (evaluating 'dimmer.getBoundingClientRect')`
- B3 · C · 320px dark: aircraft window is real, exposed, responsive and retains the paper ticket — `Error: page.evaluate: TypeError: Cannot read properties of null (reading 'getBoundingClientRect')`
- B3 · W · 320px dark: aircraft window is real, exposed, responsive and retains the paper ticket — `Error: page.evaluate: TypeError: null is not an object (evaluating 'dimmer.getBoundingClientRect')`
- B3 · C · 320px light: aircraft window is real, exposed, responsive and retains the paper ticket — `Error: page.evaluate: TypeError: Cannot read properties of null (reading 'getBoundingClientRect')`
- B3 · W · 320px light: aircraft window is real, exposed, responsive and retains the paper ticket — `Error: page.evaluate: TypeError: null is not an object (evaluating 'dimmer.getBoundingClientRect')`
- B3 · C · 390px dark: aircraft window is real, exposed, responsive and retains the paper ticket — `Error: page.evaluate: TypeError: Cannot read properties of null (reading 'getBoundingClientRect')`
- B3 · W · 390px dark: aircraft window is real, exposed, responsive and retains the paper ticket — `Error: page.evaluate: TypeError: null is not an object (evaluating 'dimmer.getBoundingClientRect')`
- B3 · C · 390px light: aircraft window is real, exposed, responsive and retains the paper ticket — `Error: page.evaluate: TypeError: Cannot read properties of null (reading 'getBoundingClientRect')`
- B3 · W · 390px light: aircraft window is real, exposed, responsive and retains the paper ticket — `Error: page.evaluate: TypeError: null is not an object (evaluating 'dimmer.getBoundingClientRect')`
- B3 · C · 768px dark: aircraft window is real, exposed, responsive and retains the paper ticket — `Error: page.evaluate: TypeError: Cannot read properties of null (reading 'getBoundingClientRect')`
- B3 · W · 768px dark: aircraft window is real, exposed, responsive and retains the paper ticket — `Error: page.evaluate: TypeError: null is not an object (evaluating 'dimmer.getBoundingClientRect')`
- B3 · C · 768px light: aircraft window is real, exposed, responsive and retains the paper ticket — `Error: page.evaluate: TypeError: Cannot read properties of null (reading 'getBoundingClientRect')`
- B3 · W · 768px light: aircraft window is real, exposed, responsive and retains the paper ticket — `Error: page.evaluate: TypeError: null is not an object (evaluating 'dimmer.getBoundingClientRect')`

## Follow-up: all 28 assertion contexts (plus two window runner failures above)

### accessibility-surfaces.browser.test.mjs

- A2 · C/W · dark surface accessibility >> calendar keeps a contrasting focus ring on its dark band — `Test timeout of 45000ms exceeded.; Error: locator.evaluate: Test timeout of 45000ms exceeded. Call log: - waiting for locator('button[data-month="10"]').locator('xpath=ancestor::section[1]')`
- A1 · C/W · dark surface accessibility >> photo-scene focus uses a contrasting two-tone indicator without changing geometry — `Error: expect(received).toBe(expected) // Object.is equality Expected: "solid" Received: "auto"`
- A1 · C/W · dark surface accessibility >> shortlist eyebrow and ordinary title focus contrast use the actual paper surface — `Error: expect(received).toBe(expected) // Object.is equality Expected: "solid" Received: "auto"`
- A2 · C/W · light surface accessibility >> calendar keeps a contrasting focus ring on its dark band — `Test timeout of 45000ms exceeded.; Error: locator.evaluate: Test timeout of 45000ms exceeded. Call log: - waiting for locator('button[data-month="10"]').locator('xpath=ancestor::section[1]')`
- A1 · C/W · light surface accessibility >> photo-scene focus uses a contrasting two-tone indicator without changing geometry — `Error: expect(received).toBe(expected) // Object.is equality Expected: "solid" Received: "auto"`
- A1 · C/W · light surface accessibility >> shortlist eyebrow and ordinary title focus contrast use the actual paper surface — `Error: expect(received).toBe(expected) // Object.is equality Expected: "solid" Received: "auto"`

### design-editions.browser.test.mjs

- B2 · C · 1440px dark: aviation home retains a separate interactive month band — `Error: expect(received).toBeGreaterThanOrEqual(expected) Expected: >= 32 Received: 20`
- B2 · C/W · 1440px light: aviation home retains a separate interactive month band — `Error: expect(received).toBeGreaterThanOrEqual(expected) Expected: >= 32 Received: 20`
- B2 · C/W · 320px dark: aviation home retains a separate interactive month band — `Error: expect(received).toBeGreaterThanOrEqual(expected) Expected: >= 32 Received: 16.8125`
- B2 · C/W · 320px light: aviation home retains a separate interactive month band — `Error: expect(received).toBeGreaterThanOrEqual(expected) Expected: >= 32 Received: 16.8125`
- B2 · C/W · 390px dark: aviation home retains a separate interactive month band — `Error: expect(received).toBeGreaterThanOrEqual(expected) Expected: >= 32 Received: 20`
- B2 · C/W · 390px light: aviation home retains a separate interactive month band — `Error: expect(received).toBeGreaterThanOrEqual(expected) Expected: >= 32 Received: 20`
- B2 · C · 768px dark: aviation home retains a separate interactive month band — `Error: expect(received).toBeGreaterThanOrEqual(expected) Expected: >= 32 Received: 20`
- B2 · C/W · 768px light: aviation home retains a separate interactive month band — `Error: expect(received).toBeGreaterThanOrEqual(expected) Expected: >= 32 Received: 20`

### goldilocks.browser.test.mjs

- A4 · C/W · initial hero and six visible shortlist photographs decode, not all 100 guides — `Test timeout of 45000ms exceeded.`


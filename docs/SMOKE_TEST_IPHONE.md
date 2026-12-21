# LIFTED STATES — iPhone Safari Smoke Test

Durable checklist. Walk this on a physical iPhone to certify the current
deployment against Safari. Expected walk time: ~10 minutes.

## Setup

1. **Settings → Safari → Clear History and Website Data** (one-time, kills stale cache)
2. Open Safari, navigate to: `https://liftedstates.com/app.html?v=iphone-smoke1`
3. Pass the age gate if shown

## TIER A — Must-pass (patch correctness)

If any of these fail, do not promote the build and flag for rebase.

- [ ] **A1** — Session time context selector defaults to **"Unknown"** with a `?` icon
  - Fail if: defaults to AM/PM or shows "Automatic local time"
- [ ] **A2** — Consumption mode selector defaults to **"Unknown"**
  - Fail if: defaults to "Flower"
- [ ] **A3** — Time row renders 6 buttons left-to-right: `?` Unknown, `◷` Clock, `☀` AM, `☼` Mid-day, `◒` PM, `☾` Night
  - Fail if: 5 buttons, labels missing or wrong, "Auto" label present
- [ ] **A4** — Tapping the `◷` Clock button, saving a session, then exporting V2 and opening the JSON (in Files or Notes), the new session contains `"timeContextSource": "CAPTURE_LOCAL_CLOCK"`
  - Fail if: field absent or says `UNRECORDED`
- [ ] **A5** — Daily Profile / ASK view shows an "UNKNOWN time: X session(s) not allocated" line above the four period cards
  - Fail if: no such line appears (assuming you have unallocated historical records)

## TIER B — Should-pass (polish / regression)

- [ ] **B1** — Time row sits in a clean 3-column grid in portrait mode
- [ ] **B2** — Opening a stash detail: PERCEIVED TERPENE PROFILE disc renders, COA inline form renders, SIMILAR ON YOUR SHELF renders (if ≥2 similar items exist), CHRONICLE renders
- [ ] **B3** — Landing hero PAIR button opens correctly
- [ ] **B4** — Export V1 and export V2 both download as valid JSON (open them, confirm they parse)
- [ ] **B5** — After saving a session, the time context selector resets to Unknown (not stuck on last choice)
- [ ] **B6** — Edible save flow has "Unknown / not recorded" as the default time context

## TIER C — Bonus (real-backup verification)

- [ ] **C1** — On your Mac, open `EXPORT_PAIR_CHECK.html` from the CHEEBS Round-Trip Gauntlet. Drop in the V1 and V2 you exported from iPhone. Hit Compare.
  - Expected: **PASS · Context matches**, 0 session context changes, 0 edible context changes
  - If PASS: save the aggregate report JSON as `certifications/ROUNDTRIP_REAL_IPHONE_YYYYMMDD.json`
  - If FAIL: capture the result and flag — real divergence worth investigating

## Reporting template

```
iPhone Safari smoke test — <date>
Device: iPhone <model> on iOS <version>
Browser: Safari <version>

Tier A: [PASS / FAIL — specify which items failed]
Tier B: [PASS / FAIL with notes]
Tier C: [PASS / FAIL / SKIPPED]

Notes:
<any observations>
```

Save successful runs under `certifications/IPHONE_SMOKE_TEST_<date>.md`.

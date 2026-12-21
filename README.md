# LIFTED STATES

**A private, offline-first cannabis journal that runs entirely in your browser.**
No account. No cloud. No subscription. Your observations never leave your device.

Live at **[liftedstates.com](https://liftedstates.com)** &middot; Free &middot; $29 one-time PRO &middot; 21+

> **The thesis** &mdash; *You don't have to know the strain to know the weed.*

---

## Why this exists

This project started as a physical blind observational study. Eight strains
of homegrown cannabis, numbered 1&ndash;8 in a bait box, wrapped as mistletoe
gifts, handed to a small cohort of adults with a 12-question clipboard
protocol.

Five strains had known identities. Three were unknowns from seed sources
whose lineage strongly suggested indica. Blind, in the founder's own body,
the three unknowns did not land that way. That broke the Indica/Sativa/Hybrid
classification system that had been handed down. **LIFTED STATES is the
digitization of the test that broke it.**

Full origin: [liftedstates.com/story.html](https://liftedstates.com/story.html)

## Headline feature: BLIND REVEAL

Every user who logs blind-then-unblinded sessions sees a single stat:
**how often the retail label matched what they actually felt.**

A one-sentence quantification of the thesis in each user's own numbers.
Share-ready. The whole app lands in one screenshot.

Try the live demo: [liftedstates.com/reveal.html](https://liftedstates.com/reveal.html)
(click **SEE A SAMPLE &rarr;** for a preview with no data of your own)

## Architecture highlights

- **Single-file app** &mdash; one HTML file, vanilla JavaScript, no framework,
  no build step
- **Zero backend for session data** &mdash; everything lives in browser
  IndexedDB and localStorage on the user's device
- **ECDSA-P-256 signed license tokens** &mdash; the $29 PRO upgrade verifies
  against a public key baked into the HTML, no server call, no account recovery
  because there is no account
- **Cloudflare Worker license issuer** &mdash; stateless, no DB, Stripe is
  source of truth (source in `worker/lifted-states-license/`)
- **Round-trip context-preservation patch** &mdash; a boundary module
  (`LSContext`) that enforces one-way data flow between source objects and
  derived views. Certification artifact in `certifications/`.

**Two lanes, one firewall:** personal observation and empirical reference
(COA / lab chemistry) stay separate by design. The connection between a
personal observation and lab chemistry requires explicit user attestation
of specimen identity. No cross-domain score, identity inference, or
fabricated measurement is ever produced.

## Pages

- [`liftedstates.com`](https://liftedstates.com) &mdash; landing
- [`/app.html`](https://liftedstates.com/app.html) &mdash; the application
- [`/reveal.html`](https://liftedstates.com/reveal.html) &mdash; BLIND REVEAL scorecard
- [`/story.html`](https://liftedstates.com/story.html) &mdash; the mistletoe origin story
- [`/press.html`](https://liftedstates.com/press.html) &mdash; press kit

## Audit trail

- **CHEEBS Observational Integrity Audit** &mdash; compared real V1 and V2
  backups against the reconciliation contract
- **Round-Trip Context Preservation Gauntlet v1.0** &mdash; certified the
  context-preservation patch (commit `cfa3d99`) with 28/28 passing tests
- **Live site round-trip certification** &mdash; in-page pair check against
  the deployed build, PASS verdict, 0 context changes across 40 session fields
  and 9 edible fields. See
  [`certifications/ROUNDTRIP_V1_LIVE_PAIR_CHECK.json`](certifications/ROUNDTRIP_V1_LIVE_PAIR_CHECK.json)
- **Real-backup pair check** &mdash; PASS_PAIR_CONTEXT verdict against actual
  phone + desktop exports of live user data. See
  [`certifications/ROUNDTRIP_V2_REAL_BACKUP_PAIR_CHECK.json`](certifications/ROUNDTRIP_V2_REAL_BACKUP_PAIR_CHECK.json)

## Repository layout

| Path | What it is |
|---|---|
| `index.html` | Landing page |
| `app.html` | The LIFTED STATES application (single file) |
| `reveal.html` | BLIND REVEAL hit-rate scorecard |
| `story.html` | The mistletoe origin story |
| `press.html` | Press kit |
| `context-integrity.js` | Context-preservation boundary module (`LSContext`) |
| `affinity.js` | Similarity scoring (requires recognized method + period) |
| `lifted-ui.js` | Session capture UI enhancements |
| `worker/lifted-states-license/` | Cloudflare Worker that issues signed license tokens |
| `assets/` | Fonts, icons, hero art, origin photos |
| `certifications/` | Durable audit artifacts |
| `LICENSE` | Proprietary license. All rights reserved. |

## Build and run locally

No build step. Static files. Serve the folder with any static server:

```sh
python3 -m http.server 8080
# or
npx serve .
```

Then open `http://localhost:8080/app.html`. The age gate must be cleared
on first run. All data stored locally; nothing is sent to a server.

## Status

- **Platform:** web (works on any modern phone, desktop, or tablet)
- **Build:** round-trip certified, see `certifications/`
- **License:** proprietary &mdash; see `LICENSE`
- **Publisher:** Range Art and Design LLC (San Diego)

## For press and reviewers

Press kit, high-resolution assets, founder bio, and quotable material:
[liftedstates.com/press.html](https://liftedstates.com/press.html)

## Not in this repository

The CHEEBS empirical research stack, the Kernel V1.0 math, and the State
Engineering Framework live in separate agreements and are available to
serious acquirers under NDA.

---

Keywords: cannabis journal, weed journal, offline cannabis app, private cannabis tracker, local-only cannabis app, cannabis observation, cannabis research, indica sativa, strain journal, bagseed journal, blind test, offline-first web app, no-account app, single-file HTML app, IndexedDB app, vanilla JavaScript.

# LIFTED STATES

A personal cannabis observation app. Private, local-only, offline-capable.
No account. No backend. No analytics on your sessions.

Live at **https://liftedstates.com**

## What it is

LIFTED STATES is a journal, not a strain-review site, recommendation engine
or social feed. The design rule is simple:

> Personal observation and empirical reference are kept in separate lanes.
> They are never fused. A shared specimen is linked only by the user's
> explicit attestation. No cross-domain score, identity inference, or
> fabricated measurement is ever produced.

The app records what you actually observed — mood tags, perceived terpene
presence, visual gauges, smell signals, direct terpene impression — against
a stash of items you own. It computes similarity (AFFINITY) only when you
explicitly recorded both the consumption method AND the time period.
Everything else stays UNKNOWN by design.

## Architecture

**Two lanes, one firewall:**

1. **Personal observation lane** — your records, tags, impressions, COA
   captures. Lives entirely in browser IndexedDB on your device.
2. **Empirical reference lane** — the CHEEBS research stack (not bundled
   in this repo; available to acquirers under separate terms).

These lanes do not merge. Ever. The connection between a personal
observation and an empirical chemistry record requires explicit user
attestation of specimen identity, nothing more.

## Audit trail

This codebase has been independently audited:

- **CHEEBS Observational Integrity Audit** — compared real V1 and V2
  backups against the reconciliation contract.
- **Round-Trip Context Preservation Gauntlet v1.0** — certified the
  context-preservation patch applied in this build (commit `cfa3d99`),
  with 28/28 passing unit tests and a certified source diff.
- **Live site certification** — in-page round-trip pair check executed
  against the deployed https://liftedstates.com build, PASS verdict,
  0 context changes across 40 session fields and 9 edible fields.
  See `certifications/ROUNDTRIP_V1_LIVE_PAIR_CHECK.json`.

## Repository layout

| Path | What it is |
|---|---|
| `index.html` | Landing page |
| `app.html` | The LS application |
| `context-integrity.js` | Context-preservation boundary module (`LSContext`) |
| `affinity.js` | Similarity scoring (requires recognized method + period) |
| `lifted-ui.js` | Session capture UI enhancements |
| `match.html` | Budtender QR landing |
| `claim.html`, `privacy.html` | Supporting pages |
| `assets/` | Fonts, icons, vendor libs |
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

## Verifying an export

To verify a backup round-trips cleanly, use the `EXPORT_PAIR_CHECK.html`
tool from the CHEEBS Round-Trip Certification Gauntlet. Export a V1 and
a V2 from your journal with no edits in between, drop both into the
checker, confirm PASS verdict.

## Status

- Platform: web (Chromium verified, iPhone Safari pending)
- Build: `cfa3d99` as of 2026-12-20 (round-trip certified)
- License: proprietary — see `LICENSE`
- Contact: Range Art and Design LLC

## Not in this repository

- The CHEEBS empirical research stack (5 packages)
- Proprietary math (Kernel V1.0, State Engineering Framework)
- Design assets and brand identity files

These are governed by separate agreements. Available to serious
acquirers under NDA.

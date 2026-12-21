# Analytics setup (privacy-first)

The live site currently has no analytics. For a buyer conversation, a basic
usage signal in month 2 matters more than perfect month-1 data.

This note documents a one-command way to enable Plausible Analytics.
Plausible is privacy-respecting (no cookies, GDPR-friendly, no personal
data captured) and the script is tiny.

## Option A — Plausible (recommended)

1. Create an account at https://plausible.io (free trial, then paid).
2. Add `liftedstates.com` as a site.
3. In `index.html` and `app.html`, find the block marked
   `<!-- LS_ANALYTICS_PLAUSIBLE_PLACEHOLDER -->` and uncomment the two
   lines directly beneath it.
4. Commit and push. Analytics starts immediately.

## Option B — GoatCounter (free, open source)

1. Create an account at https://goatcounter.com (free for personal use).
2. In both HTML files, replace the Plausible snippet with:

```html
<script data-goatcounter="https://YOUR-SITE.goatcounter.com/count"
        async src="//gc.zgo.at/count.js"></script>
```

## Option C — Self-hosted / none

Keep the placeholder comments in place. The site stays zero-analytics.

## What NOT to use

- Google Analytics / gtag — invasive, cookies, slows the app
- Any analytics that fingerprints the user — violates the LS two-lane
  doctrine that your own observations are yours alone
- Any analytics that sends session data (mood tags, terpene impressions,
  stash contents) off-device. Those live only in the user's browser,
  by design, and must continue to.

## What's safe to track

- Page views by URL
- Device class (desktop/mobile)
- Country-level geography
- Referrer

That's enough for a buyer conversation. Anything beyond that risks the
two-lane doctrine.

# Analytics setup (privacy-first)

The live site currently has no analytics. For a buyer conversation, a basic
usage signal in month 2 matters more than perfect month-1 data. This note
documents three one-token activation paths. Pick one.

In `index.html` and `app.html` there is a block marked `<!-- LS_ANALYTICS_PLACEHOLDER -->`
followed by commented-out snippets for each option. Activation is uncommenting
the right one and filling in your token.

---

## Option A — Cloudflare Web Analytics (recommended)

**Free. No cookies. No account signup needed — you already have Cloudflare for the license worker.**

1. Log in at https://dash.cloudflare.com
2. From the left sidebar: **Analytics & Logs → Web Analytics**
3. Click **Add a site**, enter `liftedstates.com`
4. Cloudflare gives you a snippet like:
   ```html
   <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "a1b2c3..."}'></script>
   ```
5. Copy just the **token** (the long string).
6. In `index.html` and `app.html`:
   - Uncomment the `<!-- Option A · Cloudflare Web Analytics -->` line
   - Replace `YOUR_CF_BEACON_TOKEN` with the real token
7. Commit and push. Analytics starts within minutes.

Reports available: unique visitors, page views, referrers, country, browser, device, response time, errors.

## Option B — Plausible

**Paid ($9/month), privacy-first, cookieless, GDPR-friendly.**

1. Create an account at https://plausible.io
2. Add `liftedstates.com` as a site
3. In both HTML files, uncomment the Plausible lines under
   `<!-- Option B · Plausible -->`
4. Commit and push

## Option C — GoatCounter

**Free for personal use, open source.**

1. Create an account at https://goatcounter.com
2. In both HTML files, replace the Option A/B blocks with:
   ```html
   <script data-goatcounter="https://YOUR-SITE.goatcounter.com/count"
           async src="//gc.zgo.at/count.js"></script>
   ```

## Option D — None

Leave all three snippets commented out. Zero tracking.

---

## What NOT to use

- Google Analytics / gtag — invasive, cookies, slows the app
- Any analytics that fingerprints the user — violates the LS two-lane doctrine
- Any analytics that sends session data (mood tags, terpene impressions,
  stash contents) off-device. Those live only in the user's browser, by
  design, and must continue to.

## What's safe to track

- Page views by URL
- Device class (desktop/mobile)
- Country-level geography
- Referrer

That's enough for a buyer conversation. Anything beyond that risks the
two-lane doctrine.

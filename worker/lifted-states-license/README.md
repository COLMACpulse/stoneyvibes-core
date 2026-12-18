# lifted-states-license

Cloudflare Worker that issues LIFTED STATES PRO licenses after a successful
Stripe Checkout. Mirrors the `holdfirm-license` worker pattern — no database,
Stripe is the source of truth, licenses are signed ECDSA-P-256 tokens the app
verifies with the baked-in public key.

## Deploy

From this directory:

```
npm i -g wrangler        # one-time, if you don't already have it
wrangler login           # one-time, auth against the Colmacpulse Cloudflare account
wrangler deploy          # pushes worker.js live under the configured name
```

Worker URL on first deploy will be:

```
https://lifted-states-license.<your-subdomain>.workers.dev
```

For HOLDFIRM that subdomain is `mccarthybpm`, so the full URL will likely be
`https://lifted-states-license.mccarthybpm.workers.dev`.

## Secrets

Set these once after the first deploy — they are never stored in git.

```
wrangler secret put STRIPE_SECRET_KEY
# paste your Stripe live-mode restricted key (needs 'Checkout Sessions: Read')

wrangler secret put SIGNING_KEY
# paste the ECDSA private key as a single-line JWK JSON string:
# {"kty":"EC","crv":"P-256","d":"...","x":"...","y":"..."}
```

The matching **public** JWK is already baked into `app.html` as `LS_PUB_JWK`.
Do not regenerate the keypair unless you intend to invalidate every license
issued so far.

## Vars

Already set in `wrangler.toml`:

- `MODE` = `"live"` — flip to `"test"` for a sandbox deploy
- `PRICE_OWN` = `price_1Uo5CaI3kpkFkrvp3BphztEA` — the LIFTED STATES PRO one-time price

## Wire the Stripe payment link

After deploying, update the Stripe payment link to redirect to the worker
instead of `liftedstates.com/claim.html`:

```
# in a shell with access to the Colmacpulse Stripe API, or via the dashboard
curl -X POST https://api.stripe.com/v1/payment_links/plink_1Uo5D1I3kpkFkrvp7tZ4ZAGF \
  -u sk_live_...: \
  -d "after_completion[type]=redirect" \
  -d "after_completion[redirect][url]=https://lifted-states-license.mccarthybpm.workers.dev/claim?session_id={CHECKOUT_SESSION_ID}"
```

Or ask me to do it via the Stripe MCP once you confirm the worker is up.

## Test

With MODE=live and a real Stripe session that has been paid:

```
curl -i "https://lifted-states-license.mccarthybpm.workers.dev/claim?session_id=cs_live_..."
```

Should return a HTML page with a license token in a textarea. The token is
two base64url chunks separated by `.`:

```
eyJ2IjoxLCJwcm9kdWN0IjoiTElGVEVELVNUQVRFUyIsImlkIjoic3RyaXBlOm93bjo...
.
MEUCIQD...  (ECDSA signature)
```

The app pastes that whole string into the license input and tap ACTIVATE.

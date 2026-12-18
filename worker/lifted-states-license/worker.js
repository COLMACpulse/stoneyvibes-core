// LIFTED STATES PRO license worker (Cloudflare Workers).
//
// Mirrors the HOLDFIRM pattern: no database. Stripe is the source of truth. A
// paid Stripe Checkout session can be reclaimed at any time at /claim — the
// worker verifies the session against Stripe's API and returns a signed ECDSA
// token. The app's activate-license input verifies the signature with the
// public JWK baked into app.html; signature + unexpired + correct product.
//
// Secrets (set in Cloudflare, never in code):
//   STRIPE_SECRET_KEY   — Stripe live-mode secret key (rk_live_...)
//   SIGNING_KEY         — ECDSA P-256 private key, JWK as JSON string
//
// Vars:
//   MODE                — "live" or "test"
//   PRICE_OWN           — Stripe price ID for LIFTED STATES PRO one-time
//                         (currently price_1Uo5CaI3kpkFkrvp3BphztEA)
//
// Routes:
//   GET /claim?session_id=cs_live_...  — human page with license token
//   GET /claim?session_id=...&format=json  — JSON { license: "..." }

const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const enc = s => new TextEncoder().encode(s);

class Fail extends Error { constructor(m, s = 400) { super(m); this.status = s; } }

async function stripe(env, path) {
  const r = await fetch('https://api.stripe.com/v1/' + path, { headers: { Authorization: 'Bearer ' + env.STRIPE_SECRET_KEY } });
  if (!r.ok) {
    let why = '';
    if (env.MODE !== 'live') {
      try {
        const e = (await r.json()).error || {};
        why = ' Stripe said (' + r.status + '): ' + (e.message || e.code || 'no message');
      } catch {}
    }
    throw new Fail('We could not confirm this order with Stripe.' + why, 502);
  }
  return r.json();
}

async function sign(env, claims) {
  const key = await crypto.subtle.importKey('jwk', JSON.parse(env.SIGNING_KEY), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const p = b64u(enc(JSON.stringify(claims)));
  const s = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc(p));
  return p + '.' + b64u(s);
}

async function claim(env, sessionId, now) {
  if (!/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(sessionId || '')) throw new Fail('Missing or invalid order reference.');
  const s = await stripe(env, 'checkout/sessions/' + encodeURIComponent(sessionId) + '?expand[]=line_items');
  if (s.livemode !== (env.MODE === 'live')) throw new Fail('Wrong payment mode.');
  if (s.status !== 'complete' || s.payment_status !== 'paid') throw new Fail('This order is not paid yet. If you just paid, wait a minute and reload this page.', 402);
  const items = s.line_items?.data || [];
  if (items.length !== 1 || items[0].quantity !== 1 || items[0].price?.currency !== 'usd') throw new Fail('This order does not match LIFTED STATES PRO.');
  const price = items[0].price.id;
  if (price !== env.PRICE_OWN || s.mode !== 'payment') throw new Fail('This order does not match LIFTED STATES PRO.');
  if (items[0].price?.unit_amount !== 2900) throw new Fail('This order does not match the LIFTED STATES PRO price.');
  return sign(env, { v: 1, product: 'LIFTED-STATES', id: 'stripe:own:' + s.id, tier: 'PRO', issuedAt: now, expiresAt: null });
}

const page = (title, body, status = 200) => new Response(
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} · LIFTED STATES</title>` +
  `<style>:root{--bg:#151a12;--gold:#d9b75d;--text:#eee5ce;--muted:#c5c2ae;--line:#414634}` +
  `*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:16px/1.6 Georgia,'Times New Roman',serif;padding:40px 16px;min-height:100vh}` +
  `main{max-width:600px;margin:0 auto;background:#171b13;border:1px solid var(--line);border-radius:14px;padding:38px 36px}` +
  `h1{font:400 italic 26px Georgia,serif;letter-spacing:.04em;color:#f3d9a0;margin:0 0 6px}` +
  `.kicker{font-size:10px;letter-spacing:.3em;color:var(--gold);margin-bottom:10px;text-transform:uppercase}` +
  `.sub{font-size:12px;letter-spacing:.18em;color:var(--muted);margin-bottom:24px;text-transform:uppercase}` +
  `textarea{width:100%;box-sizing:border-box;height:140px;font:12px ui-monospace,Menlo,monospace;background:#0f130c;color:#f3d9a0;border:0.5px solid rgba(214,190,133,0.4);border-radius:6px;padding:12px;letter-spacing:.02em;line-height:1.55;resize:vertical}` +
  `button{margin-top:12px;padding:10px 20px;font:600 11px/1.2 Georgia,serif;letter-spacing:.22em;background:var(--gold);color:#141811;border:0;border-radius:4px;cursor:pointer;text-transform:uppercase}` +
  `button:hover{background:#e8c547}p{color:var(--muted);line-height:1.6}p.note{font-size:12px;color:#8a8f7e;font-style:italic;margin-top:24px;padding-top:16px;border-top:0.5px dashed rgba(214,190,133,0.3)}` +
  `a{color:var(--gold)}code{font-family:ui-monospace,Menlo,monospace;background:#0f130c;padding:2px 6px;border-radius:3px;font-size:11px;color:#f3d9a0}` +
  `.err{padding:12px 14px;background:rgba(170,80,80,0.12);border:0.5px solid rgba(220,120,120,0.4);border-radius:6px;color:#f1c4c4}</style></head>` +
  `<body><main>${body}<p class="note">Private by design. Your records stay on your device. · <a href="mailto:hello@colmacpulse.com">hello@colmacpulse.com</a></p></main></body></html>`,
  { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' } }
);

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export default {
  async fetch(req, env, ctx, now = Date.now()) {
    const url = new URL(req.url);
    if (req.method !== 'GET') return new Response('Method not allowed', { status: 405 });
    const json = url.searchParams.get('format') === 'json';
    try {
      let token;
      if (url.pathname === '/claim') token = await claim(env, url.searchParams.get('session_id'), now);
      else return page('Not found', '<div class="kicker">— LIFTED STATES PRO —</div><h1>Nothing here.</h1><p>If you just bought the PRO upgrade and you were redirected here without a session ID, email <a href="mailto:hello@colmacpulse.com">hello@colmacpulse.com</a> with your Stripe receipt.</p>', 404);
      if (json) return Response.json({ license: token }, { headers: { 'cache-control': 'no-store', 'access-control-allow-origin': '*' } });
      return page('Your license',
        `<div class="kicker">— LIFTED STATES PRO —</div>` +
        `<h1>Payment confirmed.</h1>` +
        `<div class="sub">Your license is below.</div>` +
        `<p>Copy this license code. Open <a href="https://liftedstates.com/app.html">liftedstates.com/app.html</a>, tap a strain you've named, scroll to <em>Unlock your full signature report</em>, paste it into <em>already bought? paste your license key</em>, and tap <strong>ACTIVATE</strong>.</p>` +
        `<textarea id="t" readonly>${esc(token)}</textarea><br>` +
        `<button onclick="navigator.clipboard.writeText(document.getElementById('t').value);this.textContent='COPIED'">Copy license</button>` +
        `<p>Keep a copy somewhere safe — this page can be reloaded anytime with the same link to retrieve the code again.</p>`
      );
    } catch (e) {
      const status = e instanceof Fail ? e.status : 500;
      const msg = e instanceof Fail ? e.message : 'Something went wrong on our side. Email hello@colmacpulse.com with your Stripe receipt.';
      if (json) return Response.json({ error: msg }, { status, headers: { 'cache-control': 'no-store', 'access-control-allow-origin': '*' } });
      return page('License problem',
        `<div class="kicker">— LIFTED STATES PRO —</div>` +
        `<h1>Payment status check failed.</h1>` +
        `<div class="err">${esc(msg)}</div>` +
        `<p style="margin-top:20px">If you were just redirected from Stripe Checkout and this is your first visit, wait sixty seconds and reload — occasionally the payment record takes a moment to settle.</p>`,
        status
      );
    }
  }
};

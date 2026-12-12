# Sandwall

A daily beach puzzle: build a wall of sandbags before the tide comes in. Static site (Vite + React + TypeScript + Tailwind v4), no backend, progress in `localStorage`. See `CLAUDE.md` for the rules and code layout.

```
npm run dev     # dev server
npm test        # Vitest
npm run build   # typecheck + production build into dist/
npm run lint    # oxlint
```

## Tiers

- **Free:** today's daily (3 attempts) and one practice board per local day.
- **Unlimited Pass** (one-time purchase): unlimited practice boards, the full archive of past dailies, ad-free forever, and a gold castle flag.

## Lemon Squeezy setup

1. Create a store, then a product named **Sandwall Unlimited Pass** with a **single payment** price (match `CONFIG.PASS_PRICE_LABEL`).
2. Enable **license keys** on the product: activation limit **5**, **no expiry**.
3. Set the confirmation redirect URL to `{SITE_URL}/?purchased=1` (`SITE_URL` from `src/config.ts`). The game then opens the "Enter key" tab with a thank-you note and removes the query parameter.
4. Copy the product's checkout link into `CONFIG.CHECKOUT_URL` in `src/config.ts`. While it is empty the Pass button reads "Coming soon" and is disabled.
5. Set the store's refund policy to match the Terms page (`/terms.html`).
6. Test the whole flow with Lemon Squeezy **test mode** (test-mode keys are UUIDs too, so they pass the format check).

### How keys are checked

`CONFIG.LICENSE_MODE = 'local'` (default) only checks that the key is UUID-shaped, because Lemon Squeezy keys are random and cannot be verified offline. To verify for real, add the Cloudflare Pages Function described in `src/lib/license.ts` (`functions/api/verify-license.ts`, calling the Lemon Squeezy License API validate endpoint) and set `LICENSE_MODE` to `'remote'`.

## Local development

```
npm install
npm run dev       # dev server
npm test          # Vitest (includes the 365-date generator test)
npm run lint      # oxlint
npm run build     # typecheck + production build into dist/
npm run preview   # serve dist/ locally (_headers only applies on Cloudflare)
```

## Deploy to Cloudflare Pages

1. Push the repo to GitHub.
2. Cloudflare dashboard > **Workers & Pages** > **Create** > **Pages** > **Connect to Git**, pick the repo.
3. Framework preset **Vite**, build command `npm run build`, build output directory `dist`.
4. Under **Environment variables** add `NODE_VERSION` = the current Node LTS major (e.g. `24`; check nodejs.org/en/about/previous-releases).
5. Save and deploy. `public/_headers` (security headers, caching) and `public/404.html` are picked up automatically.

### Custom domain

1. Pages project > **Custom domains** > **Set up a custom domain**, enter the domain (e.g. `sandwall.example`).
2. If the domain's DNS is on Cloudflare, accept the CNAME it proposes; otherwise add a CNAME to `<project>.pages.dev` at your DNS host (apex domains need Cloudflare DNS or CNAME flattening).
3. Wait for the certificate to become active, then set `CONFIG.SITE_URL` to the final URL and redeploy (it feeds the canonical and Open Graph tags).
4. Update the Lemon Squeezy confirmation redirect (`{SITE_URL}/?purchased=1`).

## Pre-launch checklist

- [ ] `src/config.ts`: set `LAUNCH_DATE` (puzzle #1), `SITE_URL`, `CHECKOUT_URL`, `CONTACT_EMAIL`, `PASS_PRICE_LABEL`.
- [ ] `public/privacy.html` and `public/terms.html`: replace `[YOUR NAME]`, `[CONTACT EMAIL]`, `[COUNTRY/STATE]`, `[EFFECTIVE DATE]`, `[REFUND WINDOW]` (search for `[`), and have them reviewed (they are templates, not legal advice).
- [ ] Export `public/og-image.svg` to `public/og-image.png` (1200x630) and commit it.
- [ ] Trademark-search the name "Sandwall" in your markets.
- [ ] Lemon Squeezy: store in **live mode**, product published, refund policy matches the Terms.
- [ ] Do a real test purchase, activate the key, then refund it.
- [ ] Lighthouse (mobile) >= 90 for Performance, Accessibility, Best Practices and SEO.

## Future TODO: ads

Ads are off (`ADS_ENABLED = false`, no scripts). Before turning them on:

- Add a Consent Management Platform (CMP) for EU/UK (and other regions needing consent); do not load ad scripts before consent.
- Update `privacy.html` (and terms if needed) to describe the ad provider, cookies and choices.
- Add `public/ads.txt` from your ad network.
- Relax the CSP in `public/_headers` (see the comment there for hosts).
- Keep Pass holders ad-free (`shouldShowAds` in `src/state/entitlements.ts`) and keep ads away from the board.

## Future TODO: license hardening

Add `functions/api/verify-license.ts` (a Pages Function calling the Lemon Squeezy License API) and set `CONFIG.LICENSE_MODE = 'remote'`. The CSP already allows it (`connect-src 'self'`). See `src/lib/license.ts`.

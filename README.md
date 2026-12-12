# Sandwall

A daily beach puzzle: build a wall of sandbags before the tide comes in. Static site (Vite + React + TypeScript + Tailwind v4), no backend, progress in `localStorage`. See `CLAUDE.md` for the rules and code layout.

```
npm run dev     # dev server
npm test        # Vitest
npm run build   # typecheck + production build into dist/
npm run lint    # oxlint
```

## Free launch, Unlimited Pass later

Sandwall launches **free**: today's daily (3 attempts) and one practice board per local day. The **Unlimited Pass** (unlimited practice, the full archive of past dailies, ad-free play and a gold castle flag) is built into the game but switched off until a payment provider is chosen. The Terms and Privacy pages already say it is not yet available for purchase.

While `CONFIG.CHECKOUT_URL` is empty, the Pass button reads "Coming soon" and is disabled. When monetization is picked up later:

1. Choose a payment provider (ideally a Merchant of Record) and create a one-time-payment product that issues license keys.
2. Point its confirmation redirect at `{SITE_URL}/?purchased=1`; the game then opens the "Enter key" tab and removes the query parameter.
3. Put the checkout link in `CONFIG.CHECKOUT_URL` and set `PASS_PRICE_LABEL`.
4. Update `public/terms.html` and `public/privacy.html` with the real payment, refund and data-processing details before launch.

Until a server-side check exists, keys are only format-checked (`CONFIG.LICENSE_MODE = 'local'`); see "Future TODO: license hardening".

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

## Pre-launch checklist

- [x] `src/config.ts`: `LAUNCH_DATE`, `CONTACT_EMAIL`, `CHECKOUT_URL = ''`, `ADS_ENABLED = false`.
- [x] `public/privacy.html` and `public/terms.html` filled in (not legal advice; have them reviewed).
- [x] `public/og-image.png` (1200x630) committed.
- [ ] After the custom domain is live, set `CONFIG.SITE_URL` and redeploy.
- [ ] Trademark-search the name "Sandwall" in your markets.
- [ ] Lighthouse (mobile) >= 90 for Performance, Accessibility, Best Practices and SEO.

## Future TODO: ads

Ads are off (`ADS_ENABLED = false`, no scripts). Before turning them on:

- Add a Consent Management Platform (CMP) for EU/UK (and other regions needing consent); do not load ad scripts before consent.
- Update `privacy.html` (and terms if needed) to describe the ad provider, cookies and choices.
- Add `public/ads.txt` from your ad network.
- Relax the CSP in `public/_headers` (see the comment there for hosts).
- Keep Pass holders ad-free (`shouldShowAds` in `src/state/entitlements.ts`) and keep ads away from the board.

## Future TODO: license hardening

Before selling the Pass, add `functions/api/verify-license.ts` (a Pages Function that asks the payment provider's license API whether a key is valid) and set `CONFIG.LICENSE_MODE = 'remote'`. The CSP already allows it (`connect-src 'self'`). See `src/lib/license.ts`.

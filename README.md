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

### Still to add before launch

- `public/terms.html` and `public/privacy.html` (the Pass modal links to them).
- Real values for `CHECKOUT_URL`, `CONTACT_EMAIL` and `LAUNCH_DATE` in `src/config.ts`.

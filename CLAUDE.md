# Sandwall

Original mobile-first **daily puzzle** browser game. 100% static site (Vite + React + TypeScript + Tailwind CSS v4), hosted on Cloudflare Pages. No backend, localStorage only. Art is inline SVG + Tailwind; system font stack; no external images or fonts.

## Goals
- One puzzle per player's **local calendar date**, identical for everyone. Puzzle # = days since `CONFIG.LAUNCH_DATE` + 1.
- Keep the code small, readable and solo-maintainable: small files, no state libraries, no router, no UI kits.

## Game rules
- Board **7 cols x 9 rows**; row 0 is SEA (not buildable). Tiles: `sea | sand | rock | castle | shell`. Exactly 1 castle, exactly 3 shells.
- Rocks block water and can't be built on. Castle and shells can't hold sandbags; water floods through them and carries on.
- Player has a sandbag budget B. Tap sand to place a bag, tap again to remove. Can't exceed B (counter shakes).
- "Release the Tide": water spreads orthogonally from all sea tiles through sand/castle/shell tiles without a bag. BFS distance from the sea is split into 3 roughly equal bands; flooding animates band by band (~600ms apart, small per-tile stagger).
- Result: castle flooded = "Washed away". Castle dry = saved, score = dry shells (0-3). Perfect = castle + 3 shells.
- Daily: 3 attempts. After each, show the result inline with "Rebuild" (bags stay in place). Daily ends on a perfect or after attempt 3. Best attempt: washed < 0 shells < ... < 3 shells. Progress persists per date. When over, "Reveal a perfect wall" ghost-outlines the solver's cells.
- Generator: seed `"sandwall-" + YYYY-MM-DD` -> cyrb53 -> mulberry32. Rocks on ~10-18% of non-sea tiles (clustered), castle in rows 5-8, shells in rows 2-8. Accept only if everything is reachable by water, full min cut is 4-7, and castle-only cut < full cut; otherwise reroll from the same PRNG stream (max 500 tries, then `fallback.ts`). **Budget B = full cut size.**

## Folder structure
```
src/config.ts            CONFIG constants (game name, launch date, URLs, flags)
src/game/                PURE logic, no React, no DOM, no storage
  board.ts               Tile type, COLS/ROWS, neighbours, parseBoard
  rng.ts                 cyrb53 + mulberry32 + small Rng helper
  flood.ts               flood BFS, waves/delays for the animation
  solver.ts              min vertex cut (Edmonds-Karp, node splitting)
  generator.ts           deterministic board generation + validation
  fallback.ts            hand-made valid board (last resort)
  daily.ts               local date, puzzle number, seed, getDailyPuzzle
  attempts.ts            AttemptResult, scoring, "is daily over"
src/state/
  storage.ts             tiny get/set, try/catch + JSON safety, keys "sandwall:v1:*"
  gameReducer.ts         reducer, phases, daily save/restore
  useGame.ts             useReducer hook: persistence, flood timer, midnight rollover
src/state/entitlements.ts  hasPass / canPlayPractice / canOpenArchive / shouldShowAds + useEntitlements()
src/lib/license.ts       license key verifiers (local format check, remote stub), storage, activate/clear
src/components/          UI only (Board, Tile, Header, GameScreen, NavTabs, PracticeView, ArchiveView, PassModal, AdSlot, ...)
src/index.css            Tailwind import + @theme (palette, shadows, animations)
```

## Layout and atmosphere
- The app fills the viewport: `components/Backdrop.tsx` is a fixed, `pointer-events-none`, `-z-10` coastal scene (sky, sun, clouds, gulls, horizon, 3 sliding wave layers) made of pure CSS + inline SVG. Animations use `motion-safe:` so reduced-motion users get a static scene.
- There is **no outer card**. Header, board and the controls/result group are separate frosted panels using the `glass` utility from `index.css`, in a centered column (`max-w-md`, `px-3` on phones). The column also shrinks on short screens so the board fits the viewport height, but never below 22rem (keeps tiles >= 44px at 360px wide).
- Board stays 7x9 (rules/generator depend on it).

## Spoiler guardrail
- The perfect-wall outlines may only show once the daily is over (perfect, or all 3 attempts used). Enforced by `canReveal` / `ghostCells` in `state/gameReducer.ts`; the Board must get ghost cells only through `ghostCells`. Never read `puzzle.solution` directly in UI code.

## Conventions
- Pure game logic lives in `src/game` with **no React imports**; UI lives in `src/components`.
- All persisted state goes through `src/state/storage.ts` with versioned keys `sandwall:v1:*` (e.g. `sandwall:v1:daily:2025-06-15`). Bump the version when the saved shape or generator changes incompatibly.
- Tailwind v4, CSS-first: palette and tokens live in `@theme` in `src/index.css`; no `tailwind.config.js`.
- Phases: `building | flooding | result | done`. An attempt is recorded the moment the tide is released (so refreshing mid-flood can't dodge it); the flood animation is purely visual.
- Tiles are real `<button>`s, at least 44px on a 360px-wide screen. Header icon buttons need `aria-label`s.
- Tests (Vitest): `npm test`. Generator changes must keep the 365-date test green.
- `erasableSyntaxOnly` is on: no enums or constructor parameter properties.

## Commands
- `npm run dev` - dev server
- `npm test` - Vitest
- `npm run build` - typecheck + production build into `dist/`
- `npm run lint` - oxlint

## Rules for Claude
- **Never add a backend or third-party scripts without being asked.**
- No external fonts/images/CDNs. Keep dependencies minimal; no state-management libraries, router, or UI kits.
- `CHECKOUT_URL`, `ADS_ENABLED` and `LICENSE_MODE = 'remote'` stay off until asked. No ad scripts, no `functions/` folder yet.

## Modes and Unlimited Pass
- `GameState.mode`: `daily | archive | practice`. Archive saves under `archive:<date>` and never touches stats/streak; practice is never saved and has unlimited retries (`isOver` is always false).
- Views are `daily | practice | archive` in `App.tsx` (no router; mirrored in `location.hash`). The daily game hook lives in `App` so stats and midnight rollover work from any tab.
- Free: daily + 1 practice board/day (consumed on first tide release). Pass (`sandwall:v1:license`): unlimited practice, archive, no ads, gold castle flag.

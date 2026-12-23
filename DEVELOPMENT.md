# Thirty Letters — development guide

## Source layout (V62DN)

- `index.html`: markup, small early environment/theme bootstrap, script and stylesheet load order. Keep the classic script order; the game depends on shared globals and synchronous initialization.
- `js/words.js`: canonical 14,823-entry dictionary (before the existing MEGA/MEG correction in game.js).
- `js/game.js`: game state, scoring and word discovery, board gestures, line movement, undo/redo, rendering, board archive and local persistence.
- `js/sync.js`: authentication, puzzle/session transitions, server RPCs, board synchronization, leaderboard/career data and DEV tools.
- `js/recap.js`: daily welcome/recap and DEV preview presentation.
- `js/install.js`: Home Screen guidance.
- `css/base.css`: ordered head styles, including the three released appearance modes.
- `css/dialogs.css`: ordered late overrides, kept at their existing cascade position. Small timing-sensitive late styles remain in HTML.
- `images/`: exact original welcome, gameplay example and recap artwork, formerly inlined as data URLs.
- `tests/verify-cleanup.cjs`: V62DN migration regression comparison, including 1,000 deterministic board cases. Requires Node 24 (bundled Acorn parser); no network or database access.

## Safe release process

1. Start changes from the current DEV repository head and keep DEV test mode/account authorization intact.
2. Do not change scoring, dictionary membership, local storage keys, RPC contracts, the saved-board payload, or the 25-board cap in refactor-only changes.
3. Test sign-in, daily welcome, score submission, fresh/restore boards, refresh and cross-device recall, leaderboard, and the three appearances on desktop, mobile browser, and installed web app.
4. Deploy the **entire compatible set of changed files together**, not just index.html. Bump the version query on changed JS/CSS references to avoid mixing stale assets. Preserve both app icons and any LIVE manifest/CNAME.
5. LIVE promotion is separate and should only happen after DEV acceptance. Compare DEV and LIVE changes, particularly test-only experiments and DEV-only RPCs; do not overwrite independent LIVE fixes.

### Verify this cleanup offline

From the DEV repository root, against the exact parent commit:

```sh
git show e12c95a82bf186adefb2ed8cc7c3fa9ca9c8dbf7:index.html > /tmp/thirty-letters-v62dm.html
node tests/verify-cleanup.cjs /tmp/thirty-letters-v62dm.html
```

The migration check verifies equivalent retained functions, sync/install and recap behavior, exact dictionary and artwork bytes, CSS cascade order, referenced files, script syntax, scoring across randomized layouts, per-board discoveries, save/restore, archive limit, reload, and legacy payload migration. This is a comparison against the **pre-cleanup** snapshot, not a substitute for browser and backend integration tests.

### Upcoming work

For the admin dashboard and analytics, keep data collection separate from the game engine and enforce authorization server-side. Do not expose personal data, admin permissions, or secret credentials in public client code. The existing DEV flag recognizes the `thirty-letters-dev` URL path; re-evaluate environment identification explicitly if moving DEV to a custom subdomain.

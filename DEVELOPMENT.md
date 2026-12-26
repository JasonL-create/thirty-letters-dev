# Thirty Letters — development guide

## Source layout (V62DT)

- `index.html`: markup, small early environment/theme bootstrap, script and stylesheet load order. Keep the classic script order; the game depends on shared globals and synchronous initialization.
- `js/words.js`: canonical 14,823-entry dictionary (before the existing MEGA/MEG correction in game.js).
- `js/game.js`: game state, scoring and word discovery, board gestures, line movement, undo/redo, rendering, board archive and local persistence.
- `js/sync.js`: authentication, puzzle/session transitions, server RPCs, board synchronization, leaderboard/career data and DEV tools.
- `js/recap.js`: daily welcome/recap and DEV preview presentation.
- `js/install.js`: Home Screen guidance.
- `css/theme.css`: shared Classic and Dark Mode design tokens used by the game and account page. Original gameplay stays distinct. Change the palette here rather than adding per-screen colors.
- `css/base.css`: ordered head styles, including the three released appearance modes.
- `css/dialogs.css`: dialog-specific geometry, contrast, and layout; shared palette tokens are defined in `css/theme.css`. Small timing-sensitive late styles remain in HTML.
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

### V62DR visual continuity and onboarding checks

Run `node account/test.cjs`, `node tests/verify-default-sign-in.cjs`, `node tests/verify-dev-access.cjs`, and `node tests/verify-recap-onboarding.cjs` for account handoff, sign-out confirmation/save ordering, private DEV access, and participating vs missed-day recap routing. The closed-day welcome keeps results available by choice; no change to scoring or gameplay.

### V62DS startup transition

The existing themed sign-in gate remains visually in place (routing class) until the first destination is ready; its hidden flag still represents authentication. Only an observed day close displays the calculating-results message. Recap rendering notifies the sync clock directly; no new delay or backend call. Run `node tests/verify-startup-transition.cjs` along with the V62DR checks.

### Upcoming work

For the admin dashboard and analytics, keep data collection separate from the game engine and enforce authorization server-side. Do not expose personal data, admin permissions, or secret credentials in public client code. The existing DEV flag recognizes the `thirty-letters-dev` URL path; re-evaluate environment identification explicitly if moving DEV to a custom subdomain.

### V62DT daily challenge and touch lifecycle

The welcome makes the server-provided point target primary; the preview clones the
same markup. The point completion dialog uses the existing verified score crossing
and official challenge history, and remembers presentation per player/date/device.
Tips rotate by puzzle date; no new RPC, scoring rule, or database migration.
A failed stats refresh omits the streak rather than inventing it.

Capture occupied-tile pointers on the stable board element, finish cleanup before
render/mutation, and cancel on capture loss, touch cancellation, page backgrounding,
orientation change, cloud restore, and day rollover. The 180 ms hold and 5 px drag
threshold remain unchanged. Blank selections no longer advertise moves; actual
line movement rules remain unchanged.

Run `node tests/verify-gesture-logic.cjs` and the startup/recap/access tests. With
Playwright and Chromium installed, run `node tests/verify-challenge-and-gestures.cjs`
for touch and visual layout regression checks using offline stubs. Real iPhone Safari
and installed web app testing are still required before promoting to LIVE.

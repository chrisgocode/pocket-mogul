<img src="assets/icon.svg" width="64" height="64" alt="">

# Pocket Fortune

Store name: **Pocket Fortune Business Empire**. Home-screen name: **Pocket Fortune**. App Store subtitle: **Business Empire**. Full marketing name: **Pocket Fortune: Business Empire**.

A portrait mobile idle wealth game for iOS and Android: tap for cash, then build wealth through businesses, fictional markets and rental property. Built with Expo, React Native and TypeScript.

- **Design contract:** [`docs/spec.md`](docs/spec.md) (v1.1, owner-approved)
- **Build plan:** [#19](https://github.com/chrisgocode/pocket-mogul/issues/19), one sub-issue per phase
- **Terms:** [`GLOSSARY.md`](GLOSSARY.md)

## Status

| Phase | Issue | State |
|---|---|---|
| 1 Foundation | [#38](https://github.com/chrisgocode/pocket-mogul/issues/38) | Built; starts on iOS and Android |
| 2 Economy and persistence | [#21](https://github.com/chrisgocode/pocket-mogul/issues/21) | Tapping, the Game engine, the SQLite save, and save safety ([#27](https://github.com/chrisgocode/pocket-mogul/issues/27)) built |
| 3 Tapping and businesses | [#22](https://github.com/chrisgocode/pocket-mogul/issues/22)–[#24](https://github.com/chrisgocode/pocket-mogul/issues/24) | Wallet upgrades, businesses, upgrades, managers, sales and Tier unlocks built |
| 4 Property and offline | [#26](https://github.com/chrisgocode/pocket-mogul/issues/26) | Properties and rent built; offline earnings ([#25](https://github.com/chrisgocode/pocket-mogul/issues/25)) not started |
| 5 Markets and portfolio | [#28](https://github.com/chrisgocode/pocket-mogul/issues/28) | Seeded market simulation, stock trading ([#29](https://github.com/chrisgocode/pocket-mogul/issues/29)), dividends ([#30](https://github.com/chrisgocode/pocket-mogul/issues/30)) the crypto market ([#31](https://github.com/chrisgocode/pocket-mogul/issues/31)) and the Portfolio tab, goals and activity history ([#32](https://github.com/chrisgocode/pocket-mogul/issues/32)) built |
| 6 Ads and native validation | — | Not started |
| 7 Deep businesses | [#71](https://github.com/chrisgocode/pocket-mogul/issues/71) | Shared business core and treasury ([#73](https://github.com/chrisgocode/pocket-mogul/issues/73)), staff and growth stages ([#74](https://github.com/chrisgocode/pocket-mogul/issues/74)), risks and insurance ([#75](https://github.com/chrisgocode/pocket-mogul/issues/75)), the Vending Machine mechanic ([#76](https://github.com/chrisgocode/pocket-mogul/issues/76)), the Car Wash mechanic ([#77](https://github.com/chrisgocode/pocket-mogul/issues/77)), the Delivery Company mechanic ([#78](https://github.com/chrisgocode/pocket-mogul/issues/78)) and takeovers ([#79](https://github.com/chrisgocode/pocket-mogul/issues/79)) built |

Phase 1 is a runnable shell. It has five tabs, each with its own Stack, and Goals and Settings open from the header. It shows the validated v1 catalog read-only.

#21 adds the first slice of the Game engine. Tapping the card on Home earns $1 per tap. Taps are collected into one TapBatch command for at most 250 ms (sooner when the app leaves the foreground) and committed to an on-device SQLite save, so cash survives a restart. Every command runs through one serialized queue, and each commit writes the snapshot and the command receipt in one exclusive transaction. A repeated command ID returns its recorded result. If a save fails, the unsaved taps roll back on screen.

#27 hardens the save. After a verified commit, at most once a minute, the Game copies the save into `save_backups` (two kept). A save from an older schema is backed up, then migrated explicitly (`MIGRATIONS` in `src/application/saveFormat.ts`, tested against `src/application/fixtures/save-v1.json`). A corrupt latest snapshot restores the newest valid backup and shows a "Save restored" notice; the damaged document is kept in `diagnostics`. A save from a newer schema, an economy version this build doesn't bundle, or a damaged save with no valid backup stops on an explanation screen and is never overwritten or reset. When `economyVersion` changes, the time since the last checkpoint is settled at the save's old rates before the new ones apply; old economies stay bundled in `src/content/index.ts`. Receipts older than 30 days are pruned on launch. Settings has Reset Save behind a confirmation sheet.

#26 adds properties. The Properties tab lists all 8 listings, buyable whenever cash allows. A bought property starts vacant; Rent Out starts rent minus upkeep, and Unrent stops both. Renovation, Furnishings and Building Systems (0 to 10) and Expansion (0 to 4, not on City Studio or Starter House) apply at once, each previewed in the confirmation sheet with its cost, rent, upkeep and value change. Selling pays 95% of the estimated value, and estimated value counts toward net worth.

#28 adds the seeded market. Every save has its own market seed, and stock and coin prices move once per market minute of simulation time, including up to 8 hours of offline time. Each move is drawn from a stable key (seed, tick, scope, stream), so restarting or opening a chart never changes the price path. The Markets tab lists all 24 stocks and 6 coins with their change this market hour and a news feed of market events. Each asset opens to a price chart over 1 hour, 8 hours or 30 market days, with a text summary. Chart history (480 minutes and 720 hourly candles per asset) lives in its own SQLite table, written in the same transaction as the commit that closed it. Trading comes in the next ticket.

#29 adds stock trading. Each stock's details open a quote sheet for buying or selling: enter shares (up to 6 decimals) or a dollar amount, or use the 25%, 50% and Max presets. The sheet shows quantity, price, notional, the 25 bps fee, the cash change and the quote's market time. If the market ticks while it is open, the sheet keeps the entered amount and asks the player to review the new price before confirming; the engine refuses a quote from an older tick with STALE_QUOTE. Buys need $1 of notional, and selling a whole position is always allowed. Positions keep their cost basis and realized result, count towards net worth at their marked value, and show average cost and unrealized result on the stock. Trading opens permanently with the first business purchase. Stocks can be added to a watchlist shown at the top of Markets.

#30 adds stock dividends. The nine paying stocks pay fixed cents per whole share per simulation hour. Entitlement accrues for the time shares are actually held, kept exactly as an integer numerator over 1,000,000 × 3,600,000, and whole cents are paid into cash at each simulation hour boundary with the remainder carried over. The engine accrues before every trade and settles dividends before the market quotes for the same moment. Selling keeps what was already earned until the next payout; newly bought shares earn nothing for earlier time. Pending dividends count towards net worth, dividends advance during offline settlement and appear in the return summary, and a stock's details show the hourly estimate for the holding, pending dividends and the next payout. Saves move to schema 4.

#31 opens the crypto market. The six fictional coins on the Crypto segment use the same quote sheet, position card and watchlist as stocks, counted in coins rather than shares, with the 50 bps crypto fee. Coins move on their own shock streams with the crypto column of spec §11 (±80 bps common, ±180 bps asset, no sector shock, ±8 bps regime drift, ±100 bps 6-tick events), so listing them never changes a stock price; a golden fixture pins both price paths. There are no dividends, staking, mining or wallets.

#32 fills in the Portfolio tab, goals and activity history. Portfolio shows net worth, cash and owned assets apart, with an expandable explanation of how each asset is valued, income by source (net per minute for businesses and rent, per market hour for dividends, and lifetime earnings), every holding (businesses at carrying value beside their sale quote) and realized and unrealized market results. Goals, from the header, lists the 13 goals with badges; one goal not yet reached can be pinned to Home. Goals pay no cash, and a commit that completes any raises one `goalsCompleted` game event for later natural-break ads. The activity history records purchases, sales, upgrades, rentals, trades, dividend payouts and offline settlements in a `ledger_entries` table trimmed to the newest 2,000, groups taps and passive income into one earnings entry, and keeps lifetime totals on the save. Saves move to schema 5.

#73 replaces the business model with the deep-business core. Rates are per business day (10 simulation minutes). A business serves `min(demand, capacity)` customers at one of five price levels and pays upkeep per unit and a cost per customer; its figures are derived from the catalog in spec §5.1. Profit lands in the business's treasury, and the payout setting (50% at purchase) moves that share to cash. Extra units (up to 3 at the Startup stage) and Quality and Efficiency upgrades are paid from the treasury. The player can deposit into or withdraw from a treasury at any time. A treasury never goes below zero: a business whose loss empties it closes until a deposit reopens it, and its closure shows in the activity history and the return summary. Net worth counts every treasury, and a sale pays 60% of the business's spending plus its whole treasury. Saves move to version 2, and a version 1 save opens as a fresh game.

#74 adds staff and growth stages. Each business can hire operations staff (+20% capacity each), sales staff (+15% demand each) and, from stage 2, one manager (+10% to positive profit). Wages come out of daily profit and hiring pays a signing fee of three days' wages from the treasury; firing is free. A manager sets the most profitable price at each business day boundary, offline too. Businesses grow through five stages, Startup to Global: an upgrade is paid from the treasury once the unit count is at the stage's cap and the business has been owned long enough, and it raises the unit and staff caps.

#75 adds risks and insurance. Each business has three incidents in content, one per category (equipment, liability, supply), drawn at each business day boundary from the save's seed, so live play and offline settlement draw the same ones. An incident costs the treasury some days of catalog revenue (at most 20% of the treasury), or cuts capacity or raises the cost per customer for some days. None strike in a business's first 30 days, and a business has at most one lasting incident at a time. From stage 2 the player can insure each category for a daily premium of 2% of catalog revenue: a policy covers 80% of a treasury loss and halves a capacity loss or cost rise and its duration. A policy lapses when the treasury can't pay its premium, and a manager renews it once it can. Incidents from an absence show in the return summary and the activity history.

#76 adds the Vending Machine mechanic, the first flagship. From stage 2 (Local), with a one-time coach mark, the details show five locations (Office, Gym, School, Station and Hospital), each with slots, a traffic multiplier and a taste for snacks, drinks and healthy items. The player places machines (new ones stand at the Office) and picks each location's stock mix; how well the mix matches the taste multiplies demand there, from 60% to 140%. Machines hold stock, each day sells stock in proportion to customers served, and a location with no stock serves no one. Restocking fills a location for a fee per machine from the treasury, one location or all at once; operations staff are named Restocking and refill every location at each day boundary, offline too. A manager moves each location to its best mix. At stage 5 (Global), card readers add 20% to demand at every price.

#77 adds the Car Wash mechanic. From stage 2 (Local), with a one-time coach mark, walk-ins pick a package (Basic, Deluxe or Ultimate, 60/30/10 percent by default), each with its own price and bay time; capacity counts bay time, so the player can stop offering Deluxe or Ultimate to wash more cars on a busy day. Each day's weather comes from the save's seed (Sunny, Cloudy, Rain or After rain: 120, 100, 50 and 160 percent of walk-ins) and the details show the next three days. Members pay a daily fee whatever the weather and use bay time first; they join each day in proportion to Quality and the membership price, up to a cap the player sets, and leave when capacity is short. A manager raises the cap ahead of forecast rain. At stage 5 (Global), detailing adds a fourth package at the top price.

#78 adds the Delivery Company mechanic. From stage 2 (Local), with a one-time coach mark, operations staff become Drivers: each crews two vans and a van without a driver delivers nothing. An offers board shows up to three client contracts a day, drawn from the save's seed (parcels per day, a rate, a length and a penalty per missed parcel); unanswered offers expire after 2 days. Accepted contracts are delivered first, in acceptance order; each missed parcel pays its penalty and walk-ins get only the spare capacity. Reputation (one to five stars, the on-time share over the last 10 days) sizes and prices new offers. Efficiency becomes the Route planner, adding parcels per van, and at stage 5 (Global) a sorting hub adds 30 percent capacity. A manager never accepts or declines, but raises the walk-in price when contracts fill the vans.

#79 adds takeovers. Each business type has three fictional rivals with a unit count and a Quality level. From stage 3 (Regional) the Deals section values each rival at 10 days of its profit and lets the player offer 90, 105, 120 or 140 percent of that. One offer runs at a time; at the next day boundary the rival accepts with a chance drawn from the save's seed (none at 80 percent, certain at 140). A yes pays the offer from the treasury and merges the rival: its units join, even above the stage cap, and Quality rises to the higher of the two. A no locks offers for that rival for 5 days.

#96 adds the disabled purchase port from the canonical [purchase scaffold spec (#95)](https://github.com/chrisgocode/pocket-mogul/issues/95). Device composition supplies a disabled adapter and an empty catalogue, with no SDK, native initialization, store networking or public purchase controls. RevenueCat remains a candidate.

#97 adds test-only verified raw-store delivery through `Game.purchases`: an explicitly authorized non-consumable fixture grants Permanent tax exemption. The Game effect, purchase receipt and completion-pending work share one SQLite transaction. Only after commit and Snapshot publication does the adapter finish (Apple) or acknowledge (Google); unavailable or lost completion responses retain retry work. Launch, foreground, callback reconciliation and `recover()` retry verified store evidence or unfinished completion. Scoped Apple transaction references/Google purchase tokens deduplicate independently of command receipts. The auxiliary ledger survives ordinary receipt pruning, Reset Save and database reopen. Production has no authorized mappings. Ownership restoration is described below; pending operations are described below. Guarantees apply only to the surviving local database, with no global consumable-wallet or reinstall guarantee.

#98 adds launch and explicit restoration through the same Game, with a purchase identity and optional provider reference in SQLite outside the progress save. Reset Save retains identity, verified permanent ownership and delivery receipts, while clearing normal progress, activity and backups. Cached permanent benefits are restored before Offline settlement even when verification or catalogue data is unavailable, provided the current policy still authorizes their store/app/environment namespace. Product mappings may be empty without discarding that namespace authority; absent or mismatched scope authorization cannot project cached benefits. Repeated restore never restores progress, cash or a second delivery. Only fresh, complete, authoritative inventory with an authorized test mapping can establish new ownership; unavailable, stale, incomplete or missing catalogue data cannot grant or remove access.

#100 coordinates pending and interrupted checkout through `Game.purchases.getState()`. Checkout and product reads join initialization, reconciliation and completion in using a two-second injected-clock bound. Pending approval grants and completes nothing; launch/foreground queries recover later verified approval even after a dropped callback or restart. Unknown checkout outcomes reconcile immediately and before retry, with no automatic second charge. A durable guard written before checkout survives restart and Reset Save; retry requires verified delivery or authoritative absence of ownership and pending payment. Repeated active checkout/restore/recovery requests share their operation, and operations serialize around existing atomic delivery. Disposal removes the one owned listener and prevents late delivery. Bounded `purchase_operation` diagnostics contain only operation/outcome and store/environment enums, never purchase evidence, identifiers or provider error text. Production stays disabled and exposes no purchase controls.

#101 adds authoritative removal. Only complete, fresh authoritative inventory may remove an explicitly named, previously granted purchase in its authorized store/app/environment and product scope. Empty offerings, cached/incomplete results and provider failures preserve access. Each receipt retains its current ownership observation; older results cannot override it, and removal wins conflicting observations at the same time. Callbacks trigger reconciliation, and replayed delivery receipts never re-grant a removed benefit. All verified sources are projected together: removing one preserves access from the others, including the legacy tax entitlement. Ownership updates, the Game projection and any exempt Offline settlement commit together; failure publishes none of them. Removal is prospective: waived debt/history stays waived, already exempt earnings are not back-taxed, and the existing Return summary is retained. Additive ownership fields remain compatible with older ledger documents; removal receipts survive restart and reset.

#102 adds provider-managed completion recovery. Provider completion and local delivery are separate facts: a failed local commit preserves the prior Snapshot, and fresh authoritative permanent ownership retries delivery through launch, foreground/events or restore. Matching provider-verified evidence is accepted without application finish/acknowledge/consume work. Repeated delivery is idempotent, and the same source-aware removal and stale-observation protection apply to managed ownership. Raw-store recovery remains supported. Native SDK selection and SDK 58 iOS/Android builds, real pending/cancel/restore/refund flows, store configuration and product approval remain future gates.

The Game exposes coordinated purchase, restore, recover and dispose operations plus a safe product metadata read; raw initialization, ownership queries, event subscriptions and completion remain private to the coordinator. The Game owns its billing listener before initial reconciliation and disposes it on shutdown. Queued delivery, cached restoration and completion-marker writes recheck disposal inside the queue and transaction before writing, so closing purchases cannot apply waiting work. Initialization, inventory, restore and raw completion waits each have a two-second injected-clock bound; late timed-out results do not establish ownership. Free play and one normal Offline settlement continue with cached access or unknown ownership. Legacy tax-entitlement injection remains supported. Pending-payment operations use the coordinated workflow described above. The local purchase database does not survive uninstall or device loss. Future verified store restoration may reconstruct permanent access; it cannot restore Game progress or an unspent consumable balance. Real SDK selection, native iOS/Android store setup and on-device acceptance remain required before any purchase launch.


## Setup

Requires Bun 1.4 or later (the package manager and script runner) and Node 22.13 or later (used by Expo and by Jest for screen tests). The app uses **development builds only**: Expo Go can't load the native ads library this game needs.

```bash
bun install
bun run ios       # build and run a dev build on the iOS Simulator (macOS + Xcode)
bun run android   # build and run a dev build on the Android Emulator (Android SDK)
bun run start     # start Metro for an installed dev build
```

`ios/` and `android/` are generated by `expo prebuild` and are not committed. Configure native behavior in `app.json` and config plugins. Rebuild after adding a native module, changing plugin options or upgrading the SDK.

## Checks

```bash
bun run check         # typecheck + lint + format check + knip + all tests + expo-doctor
bun run doctor:deps   # do the Expo-managed packages match the installed SDK? (expo install --check)
bun run test          # both suites below
bun run test:logic    # bun test: src/domain, src/content, src/application (*.test.ts)
bun run test:screens  # Jest + jest-expo: screen tests (*.test.tsx)
bun run typecheck
bun run lint          # oxlint, strict and type-aware (.oxlintrc.json); warnings fail
bun run knip:check    # unused files, exports and dependencies
bun run format        # oxfmt (.oxfmtrc.json); format:check to verify only
```

Engine tests run each Game over a fresh in-memory database from Node's built-in SQLite (`node:sqlite`, which `bun test` and Jest both load) and a fake clock. Screen tests replace `@/bootstrap/deviceGame` with the same test Game.

Logic tests use `bun test`'s global `describe`/`it`/`expect`. Screen tests use Jest because `bun test` can't load React Native, so name them `*.test.tsx` and keep them out of the logic folders. Plain `bun test` from the root would also pick up the screen tests and fail; use the scripts.

Screen tests have a 15-second timeout in `jest.config.js`. The first router render loads the app's routes and native component mocks, which can exceed Jest's default five seconds on CI runners. A timeout can leave that render running into the next test and cause misleading navigation errors.

## Git hooks and CI

`bun install` sets up a Husky pre-commit hook. It formats and lints the staged files (lint-staged, `.lintstagedrc.json`), then runs the typecheck, knip and every test, so a commit only lands when they pass. It takes about 7 seconds.

`git commit --no-verify` skips the hook, so CI is the real gate. `.github/workflows/ci.yml` runs on every pull request and every push to `main`:

| Job | What it checks |
|---|---|
| typecheck, lint, format:check, knip:check, test:logic, test:screens | The same scripts as `bun run check`, one runner each |
| Expo doctor and bundles | `expo-doctor` without its SDK version check, and the iOS and Android JavaScript bundles build |
| Workflow security | zizmor audits the workflows; actions are pinned to commit SHAs |
| Check | Passes only when every job above passes. Branch protection should require this one |

Native iOS and Android builds aren't in CI yet. They run on the owner's Mac for now.

### Expo patch updates

Expo publishes patch releases of the packages it manages (`expo`, `react-native`, `expo-*` and others) between SDKs. `bun run doctor` skips the check that the installed versions match the SDK (`EXPO_DOCTOR_SKIP_DEPENDENCY_VERSION_CHECK=1`), so a new Expo patch doesn't turn every pull request red overnight.

`.github/workflows/expo-deps.yml` does that check instead. Every morning, and on demand from the Actions tab, it runs `bunx expo install --fix` and `bun run doctor:deps`. When anything changed it opens or updates one pull request on the `chore/expo-patches` branch, pushed with `RELEASE_PLEASE_TOKEN` so CI runs on it. The pull request says whether the iOS fingerprint changed.

Most of these patches touch native code (`react-native`, `react-native-screens`). Merging one changes the fingerprint, so OTA updates stop reaching the builds players have until the next store release. Merge it when you're about to cut a release.

## Layout

| Path | Responsibility |
|---|---|
| `src/app` | Expo Router routes and screen composition |
| `src/features` | Home, Businesses, Markets, Properties, Portfolio, Goals, Settings |
| `src/domain` | Pure logic: `money.ts` (exact BigInt money units and formatters), the game state, commands and tapping rules |
| `src/application` | The headless Game engine: `createGame` from injected ports (clock, SaveStore, content, IDs), the serialized command queue, tap batching, snapshot subscriptions, the save format and `testGame.ts` (fake clock plus Node SQLite) for tests |
| `src/infrastructure` | Adapters: the SaveStore over a narrow SQL driver with migrations (`save_state`, `command_receipts`, `diagnostics`, `save_backups`, `schema_migrations`), the expo-sqlite driver (WAL, `withExclusiveTransactionAsync`), the Node SQLite driver for tests, and the device clock |
| `src/bootstrap` | The composition root: builds the device Game from the real adapters. Routes reach it only through `DeviceGameProvider`, so screens never import adapters |
| `src/content` | Versioned economy content (`economy-v1.ts`), Zod schema and validation |
| `src/ui` | Design tokens, shared components, original SVG logo marks and icons |
| `lint-rules` | Project oxlint rules (`no-comments`, `no-nondeterminism`, `no-implicit-state-machine`), fixtures, and a test proving every gate fires |

Content is validated once at startup. A bad edit shows a "Game content failed to load" screen listing every issue, and `bun run test` fails on the same issues.

## Dependency matrix

Expo SDK 58, resolved on 2026-11-03. Exact versions are locked in `bun.lock`.

| Package | Version |
|---|---|
| bun (package manager) | 1.4.3 |
| expo | 58.0.23 |
| react-native | 0.88.1 |
| react | 19.3.0 |
| react-dom | 19.3.0 (peer of expo-router's web pieces; pinned to match react) |
| expo-router | 58.0.30 (JavaScript Tabs via `expo-router/js-tabs`) |
| expo-dev-client | 58.0.18 |
| expo-constants | 58.0.15 |
| expo-linking | 58.0.16 |
| expo-font | 58.0.11 |
| expo-status-bar | 58.0.4 |
| expo-system-ui | 58.0.7 |
| expo-sqlite | 58.0.15 (the save; WAL and exclusive transactions) |
| expo-crypto | 58.0.7 (`randomUUID` for save and command IDs) |
| expo-haptics | 58.0.7 (throttled tap haptics) |
| expo-updates | 58.0.22 (over-the-air updates through EAS Update) |
| react-native-safe-area-context | 5.11.1 |
| react-native-screens | 4.30.1 |
| react-native-svg | 15.16.0 |
| zod | 4.6.7 |
| typescript | 6.0.3 (strict) |
| jest | 30.5.2 |
| jest-expo | 58.0.14 |
| @testing-library/react-native | 14.1.0 (on test-renderer 1.3.1, not react-test-renderer) |
| oxlint | 1.91.0, type-aware via oxlint-tsgolint 7.0.2005 |
| oxfmt | 0.76.0 |
| eslint-plugin-react-native | 5.0.0 (run by oxlint as a JS plugin) |
| eslint-plugin-sonarjs | 4.2.2 (JS plugin, cognitive complexity only) |
| eslint-plugin-react-you-might-not-need-an-effect | 1.1.0 (JS plugin) |
| @oxlint/plugins | 1.91.0 (types for `lint-rules/`) |
| knip | 6.44.1 (unused files, exports, dependencies) |
| expo-doctor | 1.21.6 |
| eslint-plugin-react-native-a11y | 3.5.1 (JS plugin) |
| eslint-plugin-testing-library | 7.16.2 (JS plugin, screen tests) |

Added in a later phase: react-native-google-mobile-ads ^17.4 (Phase 6). The ads package needs React Native 0.86+, the New Architecture, iOS 15.1+ and Android minSdk 24, all of which SDK 58 meets.

## Phase 1 completion gate

| Check | Result |
|---|---|
| Dependency matrix and lockfile committed | Done |
| `expo-doctor` | 20/20 checks pass |
| Hermes bundles for iOS and Android (`expo export`) | Both compile |
| Native projects generate (`expo prebuild`) | Both generate |
| Typecheck, oxlint, oxfmt, tests | Pass |
| App starts on the iOS Simulator | Done 2026-11-05 on iPhone 17 Pro (iOS 26.0), built with Xcode 27.2 |
| App starts on the Android Emulator | Done 2026-11-05 on a Pixel 7 emulator (Android 13) |
| BigInt formatting on device (spec §2) | Done: cash, prices and dividends render correctly on both |

## Xcode version

iOS builds need **Xcode 27** (SDK 58 targets Xcode 27 and iOS 27). Xcode 26.x fails to compile `expo-modules-jsi` with `sending 'slot' risks causing data races` ([expo/expo#52754](https://github.com/expo/expo/issues/52754)). Verified 2026-11-05: a clean prebuild and build on Xcode 27.2 succeeds with no patches.

## Owner-supplied release configuration

`app.json` uses `com.chrisgocode.pocketfortune` for both the iOS bundle ID and Android package. Register this identifier for the Pocket Fortune store apps. Signing, production ad IDs and store disclosures still come from the owner before release (spec §19).

#102 adds provider-managed permanent ownership recovery. A verified provider-completed purchase is separate from local delivery: a failed SQLite commit returns `saveFailed`, publishes no benefit and saves no delivered receipt. Launch, foreground/events or explicit restore can re-read fresh, complete, authoritative ownership and retry the permanent effect once. Provider-owned receipts record completion as completed alongside local delivery and never enter the application's finish/acknowledge/consume path, including after restart with a raw-store adapter. Unavailable verification preserves committed access and allows later retry. Existing raw-store completion retries and ledger records remain compatible.

This validates scripted application recovery only. Before native launch, choose and pin one SDK, validate SDK 58 iOS/Android development builds and completion ownership, configure store accounts/products, test real pending, cancellation, restoration and refund flows, and obtain product approval. RevenueCat remains a candidate. Provider completion cannot make a local consumable wallet durable across reinstall or devices; that requires a separately designed authoritative wallet. Reset Save retains the local ledger; reinstall can reconstruct permanent access only from verified provider ownership and does not restore progress.

## Over-the-air updates

Release builds check EAS Update for a newer JavaScript bundle at launch, download it in the background and run it on the next launch. Production builds listen on the `production` channel and sandbox builds on `preview` (`eas.json`).

An update reaches only builds with the same runtime version. `runtimeVersion` uses the `fingerprint` policy, a hash of the native project: adding a native package, changing a config plugin or permission, editing `modules/` or upgrading the SDK changes it, and those changes need a new store build. JavaScript, content and asset changes can ship as an update. Check with `bunx expo-updates runtimeversion:resolve --platform ios` before and after a change.

`fingerprint.config.js` lists Expo's default skips plus `package.json` scripts and `.gitignore`, so edits to those don't cut builds off from updates. Setting `sourceSkips` replaces the defaults: keep them in the list. Changing this file changes the runtime version.

Updates follow App Review Guideline 2.5.2: fixes and tuning, not new features or a changed purpose. A save written by an updated bundle must still load in the store build's bundle if the update is rolled back, so an update must not raise the save's minimum reader version.

`EXPO_PUBLIC_BILLING_VALIDATION` is inlined into the bundle, so every update must be published with its environment. The workflows and the `update:*` scripts set it.

`EXPO_PUBLIC_ANALYTICS` is inlined the same way. It turns on usage analytics, which stay off without it: see [analytics setup](docs/analytics-setup.md).

## Releases

Releases are automated with [release-please](https://github.com/googleapis/release-please) and Expo Workflows (`.eas/workflows/`), for iOS. The options considered are in [the release pipeline research](docs/release-pipeline-research.md).

```text
merge a PR to main
  release.yml (GitHub Actions)    opens or updates the "release x.y.z" PR
  preview.yml (Expo)              sandbox build with this fingerprint exists?
                                    yes: publish update to preview
                                    no:  build sandbox, upload to TestFlight

merge the release PR
  release.yml                     tags vx.y.z, creates the GitHub release,
                                  runs store-release.yml on Expo
  store-release.yml               tag matches app.json version, or fail
                                  build production, upload to App Store Connect
```

- **Version:** release-please picks the next version from the commits since the last release (`feat` raises the minor version, `fix` and `perf` the patch, a `!` or `BREAKING CHANGE` the major) and writes it to `app.json`, `package.json` and `CHANGELOG.md`. PR titles must follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/), because the squashed commit takes the title.
- **Sandbox builds** set `APP_VERSION_TRACK` in `eas.json`, so `app.config.ts` gives them the patch after `app.json`'s version. They land in a version Apple hasn't closed, even after the last release is approved. The fingerprint ignores versions, so this doesn't change it.
- **Dev menu:** sandbox builds and preview updates set `DEV_MENU=testflight`, which adds the dev menu to Settings. Store builds don't contain it, and CI checks both bundles (spec DEV01). Check an export yourself with `bun run dev-menu:check absent <export folder>`.
- **App Review:** you still submit by hand. In App Store Connect, attach the build from the Store release run (its build number is on the Expo run page), paste What's New and submit. **Never attach a sandbox build:** it listens on the `preview` channel and contains the dev menu's code.
- Nothing reaches players from a merge, and production updates start only by hand (below).
- **If the store release didn't start** (for example, Expo was down), run it again: `bunx eas-cli@latest workflow:run .eas/workflows/store-release.yml --ref v1.1.0 -F tag=v1.1.0`.

Secrets in GitHub (Settings → Secrets and variables → Actions):

| Secret | What | Why |
|---|---|---|
| `RELEASE_PLEASE_TOKEN` | Fine-grained personal access token for this repo only: Contents, Pull requests and Issues set to read and write | Release PRs opened with the built-in token don't run CI, so `Check` would never pass |
| `EXPO_TOKEN` | Expo robot access token with the Developer role | Starts the store release on Expo |

### Fix the released version over the air

`main` may hold unreleased features, so don't update players from it. Branch from the released tag, cherry-pick only the fix, push the branch and run:

```sh
bunx eas-cli@latest workflow:run .eas/workflows/production-update.yml --ref hotfix/tap-boost -F message="Fix the tap boost sheet"
```

Always pass `--ref`: without it, Expo uploads your local folder, including uncommitted changes. Approve each step on the run's page in the Expo dashboard. Merge the same fix to `main` through a PR.

To stop at 10%, reject the second approval and run `bunx eas-cli@latest update:revert-update-rollout`. After a full rollout, use `bunx eas-cli@latest update:rollback`.

Version 1.0.0 (build 3) predates this pipeline, and its runtime version differs from `main`. Fix it from a branch off `933cbf4` with `bun install --frozen-lockfile` and `bun run update:production --message "..."`, which publishes to every player at once unless you add `--rollout-percentage 10`.

## Branding and app identity

The permanent bundle ID and Android package are `com.chrisgocode.pocketfortune`, with deep links using `pocketfortune://`. Use Pocket Fortune for both the store app and RevenueCat project. The same app identity is used for sandbox testing and eventual release; billing remains disabled outside explicit sandbox validation configuration. Follow [the iOS and RevenueCat setup guide](docs/ios-revenuecat-setup.md). Earlier `com.pocketfortune.dev` and `com.pocketmogul.dev` validation configurations are rejected.

The SQLite filename `pocket-mogul.db` remains stable to preserve existing saves when updating an installation with the same app identifier. The deterministic balance seed, internal lint-rule namespace and GitHub repository URLs retain their existing identifiers. Installing the permanent bundle creates a separate app sandbox; it does not transfer saves from `com.pocketfortune.dev` or `com.pocketmogul.dev` automatically. No save or economy version changes are part of the rename.

The current icons are development placeholders. A branded icon and launch-screen artwork are separate design work. Historical native build commands in the RevenueCat evidence record describe the original binaries and retain their original project names.

# Release pipeline research: CI/CD builds and over-the-air updates

Research date: 2026-11-24. Updated 2026-11-30, when Option A was built: facts about this project were rechecked with EAS CLI 27.11.0 and App Store Connect, and the Option A sketches were replaced by the real files in `.eas/workflows/`. How to use them is in the [development guide](development.md), "Releases". Every claim cites the source it was checked against on the research date. Expo pages were read as Markdown (`<page>.md`) and many carry a `modificationDate` in November 2026. Anything not confirmed against a source is marked **Unverified**.

Expo has renamed its services: "EAS" Build, Update, Submit and Workflows are now Expo Build, Expo Update, Expo Submit and Expo Workflows. The `eas` commands, `eas.json` and `.eas/workflows/` keep their old names ([llms.txt](https://docs.expo.dev/llms.txt)). This note uses the new names, except for commands and files.

## Summary and recommendation

**Recommendation: Option A, Expo Workflows**, set up as three workflows:

1. **Merge to `main`**: Expo Workflows fingerprints the project. If the native layer changed, it builds a `sandbox` binary and uploads it to TestFlight internal testers. If not, it publishes an OTA update to the `preview` channel with `environment: preview`. Players never receive anything automatically.
2. **Store release**: [release-please](https://github.com/googleapis/release-please) keeps a release PR open with the next version and changelog. Merging it tags the release, and a GitHub Action starts the Expo store release, which builds `production` and uploads it to App Store Connect. The owner still writes the release notes and submits it for App Review by hand.
3. **Production hotfix OTA**: started by hand (`eas workflow:run`). A `get-build` job confirms that a production binary with the same fingerprint exists, an approval step follows, the update goes to 10% of players, then a second approval rolls it out to everyone.

This keeps the two decisions the owner cares about (what reaches players, and what goes to App Review) manual. CI handles the mechanics. Expo documents and maintains the pieces: the fingerprint, `get-build`, `update`, `testflight`, `require-approval` and `update-rollout` jobs ([pre-packaged jobs](https://docs.expo.dev/eas/workflows/pre-packaged-jobs.md)). Option C (GitHub's free macOS runners with `eas build --local`) is the fallback if Expo Build credits become the constraint. This repository is public, so standard GitHub-hosted runners cost nothing ([GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions)).

**Should you only ever ship OTA updates? No.** An OTA update can only replace JavaScript and assets on a binary whose fingerprint (runtime version) matches. It cannot change native code, native dependencies, config plugins, permissions, the icon or the SDK ([Expo Update](https://docs.expo.dev/eas-update/introduction.md)). Apple forbids downloaded code that "introduces or changes features or functionality of the app" ([App Review Guideline 2.5.2](https://developer.apple.com/app-store/review/guidelines/)). Expo itself frames OTA as fixes "in between app store submissions", followed by a store build that includes the fix ([Expo Update FAQ](https://docs.expo.dev/eas-update/introduction.md)). Use regular store builds for features and OTA for fixes and tuning. Details are in [the OTA-only question](#should-you-only-ever-ship-ota-updates).

## Current state of this repository

- `eas.json` has three profiles. `development` is an internal dev client. `sandbox` extends `production` and uses `environment: preview` and `channel: preview`. `production` uses `environment: production`, `channel: production` and `autoIncrement: true`, with `cli.appVersionSource: remote`. Submit profiles for both store profiles set `ascAppId: 6832775876`. There is no `.eas/workflows/` directory.
- `app.json` points `updates.url` at `u.expo.dev/99d0efbe-…`, uses `runtimeVersion: { policy: "fingerprint" }` and has `version: "1.0.0"`. `ios/` and `android/` are gitignored (Continuous Native Generation), which the Workflows `fingerprint` job requires: "If you commit your android or ios directories, the fingerprint job won't work" ([fingerprint job](https://docs.expo.dev/eas/workflows/pre-packaged-jobs.md)).
- `package.json` has `update:production` and `update:preview` (`bunx eas-cli@latest update --channel … --environment …`). The [development guide](development.md) explains why `--environment` matters: `EXPO_PUBLIC_BILLING_VALIDATION` is inlined into the bundle. It also limits updates to Guideline 2.5.2 fixes and tuning, and says an update must not raise the save's minimum reader version (development guide, "Over-the-air updates").
- `.github/workflows/ci.yml` runs checks on pull requests and on pushes to `main`. Its `Check` job is the required status. Nothing in CI builds, submits or publishes.
- App Store Connect, read 2026-11-30: version 1.0.0 is `WAITING_FOR_REVIEW`, with builds 1, 2 and 3 uploaded. The owner reports attaching build 3; the API tools used here don't show the attached build. `eas build:list` shows builds 1 and 2 have no runtime version. Build 3 (commit `c744cb4`, channel `production`) has runtime `70e41792…` and can receive updates. One production update, "One-tap upgrades (#191)" from `933cbf4`, already targets that runtime.
- Expo Build made all three store builds and Expo Submit uploaded them (`eas status`), so signing and submit credentials already work and `get-build` can see them. `eas integrations:asc:status` reports no App Store Connect connection; that is a separate feature, used for App Store Connect event triggers, and these workflows don't use it. **Unverified:** whether `eas build --local` builds are registered where `get-build` can find them.

### What changes this app's fingerprint (measured)

On 2026-11-24, `bunx expo-updates runtimeversion:resolve --platform ios` on this commit returned `c78a21d4…`. Its listed sources include `app.json` (with `version` stripped), the `withRevenueCatPins` plugin source, every autolinked native module and its version, `modules/storekit-evidence/ios`, `.gitignore`, `assets/icon.png` and **`package.json` `scripts`**. Two experiments, each reverted afterwards:

| Change | Runtime version |
|---|---|
| `version` 1.0.0 → 1.1.0 | unchanged (`c78a21d4…`) |
| add one `package.json` script | changed (`1f868d6c…`) |

Consequences:

- A store-version bump alone does not force a native build, so fingerprint automation needs its own "this is a store release" trigger. Bluesky checks for a version change for the same reason ([bundle-deploy-eas-update.yml](https://github.com/bluesky-social/social-app/blob/main/.github/workflows/bundle-deploy-eas-update.yml)). The docs agree: only the `strict` preset makes "even a version bump" change the fingerprint, and `balanced` is the default ([Fingerprint, v58](https://docs.expo.dev/versions/v58.0.0/sdk/fingerprint.md)).
- Harmless edits to `package.json` scripts or `.gitignore` changed the runtime and stranded OTA updates. `fingerprint.config.js` now skips both. Checked 2026-11-30, before the Expo package updates in the same PR: with it, adding a script or a `.gitignore` line leaves the runtime at `24a7b394…`, and changing `ios.supportsTablet` still changes it (`7a84fe71…`). `sourceSkips` replaces the preset's skips instead of adding to them, so the file repeats the `balanced` list ([Fingerprint, v58](https://docs.expo.dev/versions/v58.0.0/sdk/fingerprint.md)).
- Before that change, `main` (`c78a21d4…`) already could not update build 3 (`70e41792…`). `eas fingerprint:compare --build-id` shows that the only differences are the Expo package versions that #192 bumped and the autolinking data derived from them. Adding the config therefore took nothing away from build 3.
- `app.json` is static JSON, and channels come from `eas.json`, so `sandbox` and `production` builds of the same commit should share a fingerprint. Preview updates then exercise the same runtime as production. **Unverified** until two such builds are compared with `eas fingerprint:compare --build-id A --build-id B` ([eas-cli README](https://github.com/expo/eas-cli/blob/main/packages/eas-cli/README.md)).

Docs conflict: Expo's [deployment guide](https://docs.expo.dev/eas-update/deployment.md) still says the fingerprint policy "is experimental and not yet widely recommended" and recommends `appVersion`. The [Workflows docs](https://docs.expo.dev/eas/workflows/examples/deploy-to-production.md) and the [v58 `expo-updates` reference](https://docs.expo.dev/versions/v58.0.0/sdk/updates.md) build on fingerprints. This repo already chose `fingerprint`. Its strength is that an incompatible update cannot reach a binary.

## Mechanisms

### A. Expo Workflows (`.eas/workflows/*.yml`)

- Expo's hosted CI/CD. YAML files in `.eas/workflows/` run pre-packaged jobs on Expo's Linux and macOS workers, including `build`, `submit`, `testflight`, `update`, `update-rollout`, `fingerprint`, `get-build`, `repack`, `maestro`, `require-approval`, `github-comment` and `slack` ([introduction](https://docs.expo.dev/eas/workflows/introduction.md), [pre-packaged jobs](https://docs.expo.dev/eas/workflows/pre-packaged-jobs.md)).
- **Triggers**: `push` (branches, tags, paths), `pull_request`, `pull_request_labeled`, `pull_request_comment`, `ref_delete`, `schedule.cron`, App Store Connect events, `workflow_call`, and manual runs through `eas workflow:run` with typed `workflow_dispatch.inputs` ([syntax](https://docs.expo.dev/eas/workflows/syntax.md)). GitHub-event triggers need the repository linked to the Expo project through the Expo GitHub app ([automating EAS CLI](https://docs.expo.dev/eas/workflows/automating-eas-cli.md)).
  - Pull requests from forks do not trigger runs.
  - `[eas skip]` in a commit message skips a run.
  - A `pull_request` run uses the workflow files from the PR head ([syntax](https://docs.expo.dev/eas/workflows/syntax.md)).
- **`update` job**: `environment` "defaults to production", so a preview update must set `environment: preview`. `rollout_percentage` takes 0–100 ([update job](https://docs.expo.dev/eas/workflows/pre-packaged-jobs.md)). `update-rollout` raises an in-progress rollout, typically after a `require-approval` job ([update rollout](https://docs.expo.dev/eas/workflows/pre-packaged-jobs.md)). An approval must happen within 30 days ([require approval](https://docs.expo.dev/eas/workflows/pre-packaged-jobs.md)).
- **`testflight` job**: uploads a store build and can add it to internal or external groups, set "What to Test" notes, or submit it for Beta App Review ([TestFlight job](https://docs.expo.dev/eas/workflows/pre-packaged-jobs.md)). `submit` uploads to the store and can also take TestFlight internal `groups`.
- **Limitation**: no matrix builds ([limitations](https://docs.expo.dev/eas/workflows/limitations.md)). The jobs cannot see GitHub's `Check` result. Here that is mitigated because `main` only advances through PRs that pass `Check`.
- **Bun**: Expo Build picks the package manager from the lockfile, and `bun.lock` selects Bun ([using Bun](https://docs.expo.dev/guides/using-bun.md)).

### B. GitHub Actions with `expo/expo-github-action`

- The root action installs and authenticates EAS CLI with `token: ${{ secrets.EXPO_TOKEN }}` and a `packager` input. v9.0.0 (2026-06-02) moved to Node 24. The latest release is 9.0.2 (2026-11-06) ([action.yml](https://github.com/expo/expo-github-action/blob/main/action.yml), [CHANGELOG](https://github.com/expo/expo-github-action/blob/main/CHANGELOG.md)).
- **`preview` subaction**: runs `eas update` and comments a QR code on the PR. It needs `pull-requests: write` ([preview README](https://github.com/expo/expo-github-action/tree/main/preview), [Expo guide](https://docs.expo.dev/eas-update/github-actions.md)).
- **`continuous-deploy-fingerprint` subaction**: for each platform it computes the fingerprint, looks for an Expo build with that fingerprint, starts one if none exists (optionally with `--auto-submit`), publishes an update, and comments on PRs. Since 9.0.0 it has an `environment` input. Its README warns: "This sub action is still in development and might change without notice. It is not yet ready for use". It recommends continuous deployment only on PR branches, because on `main` "this will do a submission to the app store every time the fingerprint changes" ([README](https://github.com/expo/expo-github-action/tree/main/continuous-deploy-fingerprint)).
- **`fingerprint` subaction**: labels PRs as fingerprint-compatible or changed. It is marked "experimental" ([README](https://github.com/expo/expo-github-action/tree/main/fingerprint)).
- **Plain CLI in Actions**: `eas build --platform all --non-interactive --no-wait` with `EXPO_TOKEN`. With `--no-wait` you are "not billed for CI execution time while Expo Build performs the build" ([building on CI](https://docs.expo.dev/build/building-on-ci.md)). You can also roll your own fingerprint logic: `eas fingerprint:generate --json --environment …` plus `eas build:list --fingerprint-hash …`, or `eas fingerprint:compare` ([eas-cli README, v27.11.0](https://github.com/expo/eas-cli/blob/main/packages/eas-cli/README.md)).

### C. Local builds on GitHub's macOS runners

- `eas build --local` runs the Expo Build process on your own machine. It needs `EXPO_TOKEN` or a login ([local builds](https://docs.expo.dev/build-reference/local-builds.md)). Limitations:
  - one platform per run
  - no caching
  - `eas.json` tool-version fields are ignored
  - **"Secret" Expo environment variables are not supported**
  - you install fastlane and CocoaPods yourself
- Xcode 27, which this repo needs ([development guide](development.md)), is on the `xcode-27` and `xcode-27-xlarge` labels. That image is still a **public preview** ([runner-images#14404](https://github.com/actions/runner-images/issues/14404)). The `xcode-27` image ships Xcode 27.0, 27.1 (default) and 27.2 ([image README](https://github.com/actions/runner-images/blob/main/images/macos/xcode-27-arm64-Readme.md)). `macos-26` ships Xcode 26.x only ([macOS 26 arm64 README](https://github.com/actions/runner-images/blob/main/images/macos/macos-26-arm64-Readme.md)).
- Fastlane is the other route and needs no Expo account (Artsy, Standard Notes; see the examples table).
- Submission still works from Linux: Expo Submit runs on macOS, Linux and Windows ([submit iOS](https://docs.expo.dev/submit/ios.md)).

### Costs and limits (checked 2026-11-24)

| Item | Free | Starter | Production | Source |
|---|---|---|---|---|
| Monthly price | $0 | $19 | $199 | [expo.dev/pricing](https://expo.dev/pricing) |
| Expo Build | up to 15 Android + 15 iOS builds, low-priority queue, 45-min timeout | $45 credit | $225 credit | [pricing](https://expo.dev/pricing) |
| iOS build after credit | n/a (quota, no overage) | $2 medium / $4 large | same | [pricing](https://expo.dev/pricing), [usage-based pricing](https://docs.expo.dev/billing/usage-based-pricing.md) |
| Workflows CI minutes (jobs other than build) | 60 min | $0.018/min Linux medium, $0.075/min macOS medium | same | [pricing](https://expo.dev/pricing) |
| Build jobs inside Workflows | count as builds, not minutes | same | same | [pricing](https://expo.dev/pricing) |
| Expo Update MAU | 1,000, no overage | 3,000, then $0.005/user | 50,000 | [pricing](https://expo.dev/pricing), [usage-based pricing](https://docs.expo.dev/billing/usage-based-pricing.md) |
| Update bandwidth | 100 GiB | 100 GiB, then $0.10/GiB | 1 TiB | [pricing](https://expo.dev/pricing) |
| macOS concurrency | 1 | 2 | 10 | [pricing](https://expo.dev/pricing) |

- A Free-plan account that uses up its builds waits for the reset on the 1st of the month. Expo suggests upgrading or running local builds ([billing FAQ](https://docs.expo.dev/billing/faq.md)).
- An update MAU is "1 unique installation of an app that downloads at least 1 update" in the billing cycle ([Expo Update FAQ](https://docs.expo.dev/eas-update/introduction.md)).
- **Unverified:**
  - what happens to update delivery after a Free account passes 1,000 MAU
  - whether the `fingerprint` and `get-build` jobs consume Workflows minutes (the pricing page does not say)
- GitHub Actions: standard runners are free in public repositories, and this repository is public ([billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions), `gh api repos/chrisgocode/pocket-mogul` returns `visibility: public`). In private repositories macOS costs $0.062/min, deducted from a $12/month included amount on GitHub Free ([runner pricing](https://docs.github.com/en/billing/reference/actions-runner-pricing)). "Larger runners are not free for public repositories" ([runner pricing](https://docs.github.com/en/billing/reference/actions-runner-pricing)), so `xcode-27-xlarge` is billed. **Unverified:** whether the preview `xcode-27` label counts as a free standard runner.

## The fingerprint pattern: build or OTA?

The idea: hash everything that affects the native binary. If a store build with the same hash exists, ship JavaScript as an update; if not, a new binary is needed.

- **Expo Workflows** ([deploy to production](https://docs.expo.dev/eas/workflows/examples/deploy-to-production.md), [tutorial](https://docs.expo.dev/tutorial/cicd/production.md)):
  1. A `fingerprint` job outputs `ios_fingerprint_hash` and `android_fingerprint_hash`. Its `environment` should match the build profile.
  2. A `get-build` job per platform looks up `fingerprint_hash` plus `profile`, and optionally `distribution`, `channel` and `wait_for_in_progress`. It returns `build_id` if one exists.
  3. `build` and `submit` run when `!needs.get_x_build.outputs.build_id`. Otherwise `update` runs.
  - Expo's tag-based variant switches the trigger to `push.tags: ['v*.*.*', '!v*.*.*-rc.*']` ([tag-based releases](https://docs.expo.dev/tutorial/cicd/tag-based-releases.md)).
  - `repack` reuses a matching build with a new JS bundle for quick test binaries, but Expo says it is not suitable for production builds ([repack](https://docs.expo.dev/eas/workflows/pre-packaged-jobs.md)). One open-source app records that a repack "produced an incorrect build number" ([clarity deploy-to-testflight.yml](https://github.com/SchroederNathan/clarity/blob/main/.eas/workflows/deploy-to-testflight.yml)).
- **`expo-github-action/continuous-deploy-fingerprint`**: checks the current fingerprint, searches Expo Build for a build with the given profile and fingerprint, starts one if none exists (optionally auto-submitting), then always publishes an update to the given branch ([README](https://github.com/expo/expo-github-action/tree/main/continuous-deploy-fingerprint)). It carries the "not yet ready for use" warning.
- **Pitfalls for this repo:**
  1. A version bump does not change the fingerprint (measured above), so the "new feature release" decision cannot come from the fingerprint.
  2. A matching build may sit in TestFlight and never reach the App Store. If a production OTA keys off "a build exists", it should check a *store-released* build. Bluesky passes explicit build numbers for production updates ([bundle-deploy-eas-update.yml](https://github.com/bluesky-social/social-app/blob/main/.github/workflows/bundle-deploy-eas-update.yml)). Brent Vatne's app also checks whether the production channel is paused ([euxy deploy.yml](https://github.com/brentvatne/euxy/blob/main/.eas/workflows/deploy.yml)).
  3. `get-build` only finds Expo builds. A store binary made in Xcode would be invisible to it.

## Release flow designs

- **Channels**: one channel per build profile and environment. Expo's simple process uses channels and runtime versions and "mostly ignores branches" ([deployment](https://docs.expo.dev/eas-update/deployment.md)).
  - This repo already maps `sandbox` to `preview` and `production` to `production`.
  - Expo recommends making a staging build whenever you upload a production build, so both share a runtime. Promote a verified update with `eas update:republish --destination-channel production`, so production gets the exact bundle you tested ([deployment](https://docs.expo.dev/eas-update/deployment.md)).
  - Both Expo environments currently share one `EXPO_PUBLIC_BILLING_VALIDATION` variable (`eas env:list`, 2026-11-30), so the values match today. The pipeline still publishes production updates from source with `environment: production`, so it stays correct if the values are split later.
- **PR previews**: Expo Workflows `type: update` with `branch: pr-<n>` plus a `github-comment` job, or `expo/expo-github-action/preview`. Both need a development or compatible build to load the update. Clarity gates its previews on a maintainer-applied label and runs them in a secrets-free environment, because PR code is untrusted ([clarity pr-preview-update.yml](https://github.com/SchroederNathan/clarity/blob/main/.eas/workflows/pr-preview-update.yml)). That matters here because the repository is public.
- **Rollouts**: `eas update --rollout-percentage=10`, then `eas update:edit` to raise it or `eas update:revert-update-rollout` to undo it. Only one rollout can run per branch, platform and runtime version. `--force-end-active-rollout` (EAS CLI 24.9.0 or later) replaces a rollout with a fix ([rollouts](https://docs.expo.dev/eas-update/rollouts.md)).
- **Rollback**: `eas update:rollback` republishes an earlier update or rolls back to the embedded bundle ([rollbacks](https://docs.expo.dev/eas-update/rollbacks.md)).
  - If a downloaded update fails at launch, `expo-updates` can fall back to the embedded update (an "emergency launch") ([`expo-updates` v58](https://docs.expo.dev/versions/v58.0.0/sdk/updates.md)).
  - Either path runs the older bundle on whatever the newer one saved, which is why this repo's "must not raise the save's minimum reader version" rule matters. CI could enforce it with a custom step that compares `SAVE_FORMAT` reader versions between the update commit and the commit of the store build. **Not built; idea only.**
- **Versions**: `appVersionSource: remote` with `autoIncrement` lets Expo store and bump `ios.buildNumber` ([app versions](https://docs.expo.dev/build-reference/app-versions.md)). The user-facing `version` "should be explicitly set and updated by you" for each store release (same source).
- **Credentials for unattended submit**:
  - Run `eas credentials --platform ios`, then choose "App Store Connect: Manage your API Key" and "Set up your project to use an API Key for Expo Submit".
  - Or set `ascApiKeyPath`, `ascApiKeyIssuerId` and `ascApiKeyId` in `eas.json` ([submit iOS](https://docs.expo.dev/submit/ios.md)).
  - Run one interactive build per profile first so signing credentials exist ([building on CI](https://docs.expo.dev/build/building-on-ci.md)).
  - External TestFlight groups need test information filled in App Store Connect ([TestFlight job](https://docs.expo.dev/eas/workflows/pre-packaged-jobs.md)).
- **Inlined environment variables**: client-side `EXPO_PUBLIC_*` values must have "plain text" or "sensitive" visibility, not "secret" ([environment variables](https://docs.expo.dev/eas/environment-variables.md)). Local builds cannot read secret variables either ([local builds](https://docs.expo.dev/build-reference/local-builds.md)).

## Should you only ever ship OTA updates?

No. The reasons:

1. **Technical ceiling.** Expo's own table marks these as not possible over the air: "Change to native code or native dependencies", "Change to app permissions", "Update the Expo SDK version", "Anything that requires a new app binary version" ([Expo Update](https://docs.expo.dev/eas-update/introduction.md)). With the fingerprint policy, any such change also changes the runtime version, so older binaries simply stop receiving updates ([runtime versions](https://docs.expo.dev/eas-update/runtime-versions.md), [`expo-updates` v58](https://docs.expo.dev/versions/v58.0.0/sdk/updates.md)). The icon, app name and config plugins are fingerprint inputs too, as measured above. Each SDK upgrade, ad or purchase SDK bump, and RevenueCat pin change in this repo will need a store build.
2. **Apple.**
   - Guideline 2.5.2: apps may not "download, install, or execute code which introduces or changes features or functionality of the app" ([guidelines](https://developer.apple.com/app-store/review/guidelines/), last updated 2026-10-16).
   - Guideline 2.3.1(iv): apps may not download code "to add functionality or significantly change the app from what we see during the review process".
   - Guideline 2.5.19: no "hidden, dormant, or undocumented features".
   - Developer Program License Agreement §3.3.1(B): interpreted code may be downloaded only if it "does not change the primary purpose of the Application by providing features or functionality that are inconsistent with the intended and advertised purpose" ([DPLA](https://developer.apple.com/support/terms/apple-developer-program-license-agreement/), Schedule 1 updated 2026-10-29).
   - Reading: bug fixes, balance tuning and copy changes are the safe zone. New businesses, mechanics or monetization changes should go through review.
   - Guideline 2.3.12 also requires "What's New" text that describes significant changes ([guidelines](https://developer.apple.com/app-store/review/guidelines/)), and only a store release has that text.
3. **Google Play.** An app "may not modify, replace, or update itself using any method other than Google Play's update mechanism". The exception is code running "in a virtual machine or an interpreter". Interpreted code loaded at run time "must not allow potential violations of Google Play policies" ([Device and Network Abuse](https://support.google.com/googleplay/android-developer/answer/9888379?hl=en)).
4. **Expo's framing.** Updates are for "fixing small bugs and pushing quick fixes … in between app store submissions". For a critical bug, "quickly get the fix out and later follow up with a new submission that includes the fix built in" ([Expo Update FAQ](https://docs.expo.dev/eas-update/introduction.md)).
5. **Repo-specific reasons.**
   - Every store build embeds the bundle it shipped. Folding OTA fixes into regular store builds keeps the emergency-launch fallback recent, so older embedded bundles never meet newer saves.
   - `EXPO_PUBLIC_BILLING_VALIDATION` is inlined, so a mis-targeted OTA ships the wrong purchase configuration. Builds read it from the profile's environment.
   - Store-visible version numbers only advance with store builds.

**Suggested cadence:** a store build (`v1.x.0` tag) for every feature batch, SDK or native-dependency change, or monetization change. OTA updates to `production` only for fixes and tuning, at most until the next store release, always staged (10% → 100%). Preview OTA updates on every merge to `main`. After each store release ships, the next production OTA must target the new fingerprint.

## Options for this repository

### Option A: Expo Workflows (recommended)

**How it works.** Three files under `.eas/workflows/`: `preview.yml` runs on pushes through the Expo GitHub app, `store-release.yml` is started by the release-please Action, and `production-update.yml` is run by hand. GitHub Actions keeps doing what it does today (the `Check` job).

The files, which all pass `eas workflow:validate` but had not run when this was written:

- [preview.yml](../.eas/workflows/preview.yml)
- [store-release.yml](../.eas/workflows/store-release.yml)
- [production-update.yml](../.eas/workflows/production-update.yml)

Differences from the original sketches:

- TestFlight uploads use the `submit` job. A `testflight` job with a changelog or groups waits up to 30 minutes for Apple to process the build, and `internal_groups` must not name groups with automatic distribution ([TestFlight job](https://docs.expo.dev/eas/workflows/pre-packaged-jobs.md)).
- Preview runs wait for each other instead of cancelling, so a merge can't abandon a build or upload ([concurrency](https://docs.expo.dev/eas/workflows/syntax.md)).
- A store release fails if its tag doesn't match `version` in `app.json`.
- **Release-please (added 2026-12-02, at the owner's request):**
  - The `expo` release type updates the changelog, `package.json` and `app.json` `version`. It would also rewrite `ios.buildNumber` and `android.versionCode`, but only if they were set, and here Expo stores them remotely ([expo strategy](https://github.com/googleapis/release-please/blob/main/src/strategies/expo.ts), [app.json updater](https://github.com/googleapis/release-please/blob/main/src/updaters/expo/app-json.ts)).
  - The store release starts from a GitHub Action with `eas workflow:run --ref <tag>`, not from a tag trigger. Release PRs and tags created with the built-in `GITHUB_TOKEN` "will not trigger future GitHub actions workflows", so release-please uses a personal access token ([release-please-action README](https://github.com/googleapis/release-please-action)). Starting Expo explicitly doesn't depend on whether the Expo GitHub app sees a tag that a token created.
  - Sandbox builds take the next patch version (`APP_VERSION_TRACK` in `eas.json`, read by `app.config.ts`), so their TestFlight uploads never land in a version Apple has closed after approval. The variable sits in the build profile's `env` and not in the Expo environment, because Expo's built-in `EAS_BUILD_PROFILE` "is not available when evaluating app.config.js locally" ([environment variables usage](https://docs.expo.dev/eas/environment-variables/usage.md)). Measured: neither this variable nor a release's version bump changes the fingerprint.
- A production update runs the typecheck, lint and tests, because hotfix branches don't pass through `main`. It fails, instead of skipping, when no production build matches. It can't tell whether that build was released.
- Add Android jobs once the Play listing exists. Google Play requires the first `.aab` upload to be manual ([tutorial](https://docs.expo.dev/tutorial/cicd/production.md)).

**Cost.**

- On the Free plan, roughly 15 iOS builds a month (low priority), 60 Workflows minutes and 1,000 update MAU. Preview updates and custom jobs eat into the 60 minutes, which is probably tight with daily merges.
- Starter ($19/month, $45 credit) covers about 22 medium iOS builds and 3,000 MAU, then usage pricing ([pricing](https://expo.dev/pricing)).
- At launch scale the MAU line is the one to watch.

**Owner setup (by hand).**

1. Install the Expo GitHub app and connect `chrisgocode/pocket-mogul` to the Expo project ([automating EAS CLI](https://docs.expo.dev/eas/workflows/automating-eas-cli.md)).
2. Choose an Expo plan.
3. Add the `RELEASE_PLEASE_TOKEN` and `EXPO_TOKEN` GitHub secrets (development guide, "Releases").

Already in place on 2026-11-30: signing and submit credentials, the billing variable in both environments, and the `Team (Expo)` internal TestFlight group.

**Pros.**

- Least code: Expo maintains fingerprint, build lookup, TestFlight, approvals and rollouts.
- Results show up in the Expo dashboard.
- No Mac or Xcode upgrades to manage.
- Can run without GitHub through `eas workflow:run`.

**Cons.**

- Expo vendor lock-in, and a second CI system next to GitHub Actions.
- Cannot gate on GitHub's `Check` (acceptable while `main` is protected).
- Builds use Expo's Xcode image, not the owner's Xcode 27.2.
- Pay-as-you-grow costs.

### Option B: GitHub Actions driving Expo's cloud

**How it works.** A new `.github/workflows/release.yml` installs EAS CLI with `expo/expo-github-action@v9` and runs CLI commands. Builds still run on Expo Build, triggered with `--no-wait` so no runner minutes are burned waiting. The build-or-OTA decision is a small shell step.

```yaml
# .github/workflows/release.yml
name: Release
on:
  push:
    branches: [main]
    tags: ['v*.*.*']
  workflow_dispatch:
    inputs:
      production_ota:
        type: boolean
        default: false
permissions:
  contents: read
jobs:
  release:
    runs-on: ubuntu-latest
    environment: ${{ inputs.production_ota && 'production' || 'preview' }}
    steps:
      - uses: actions/checkout@<sha> # pin as ci.yml does
        with:
          persist-credentials: false
      - uses: oven-sh/setup-bun@<sha>
        with:
          bun-version-file: package.json
      - run: bun install --frozen-lockfile
      - uses: expo/expo-github-action@<sha> # 9.0.2
        with:
          eas-version: latest
          packager: bun
          token: ${{ secrets.EXPO_TOKEN }}
      - name: Store release
        if: startsWith(github.ref, 'refs/tags/v')
        run: eas build -p ios --profile production --auto-submit --non-interactive --no-wait
      - name: Preview build or update
        if: github.ref == 'refs/heads/main' && !inputs.production_ota
        run: |
          hash=$(eas fingerprint:generate -p ios --environment preview --json --non-interactive | jq -r .hash)
          found=$(eas build:list -p ios --build-profile sandbox --fingerprint-hash "$hash" --status finished --limit 1 --json --non-interactive | jq length)
          if [ "$found" = "0" ]; then
            eas build -p ios --profile sandbox --auto-submit --non-interactive --no-wait
          else
            eas update --channel preview --environment preview --platform ios --non-interactive --message "$(git log -1 --format=%s)"
          fi
      - name: Production OTA
        if: inputs.production_ota
        run: eas update --channel production --environment production --platform ios --rollout-percentage 10 --non-interactive --message "$(git log -1 --format=%s)"
```

The `fingerprint:generate`, `build:list --fingerprint-hash`, `--rollout-percentage` and `--environment` flags come from the [eas-cli README (v27.11.0)](https://github.com/expo/eas-cli/blob/main/packages/eas-cli/README.md). The `jq` field names (`.hash`, array length) are **unverified**: check them against real output. GitHub's `environment:` with required reviewers can stand in for `require-approval`. Raise the rollout with `eas update:edit` ([rollouts](https://docs.expo.dev/eas-update/rollouts.md)). Add the job to the `zizmor` scan; it does not belong in `Check`'s `needs`.

**Cost.** GitHub minutes are free (public repo; Linux). Expo Build and Update pricing is the same as in Option A, without Workflows minutes.

**Owner setup.**

1. Create an Expo access token and save it as the `EXPO_TOKEN` repository or environment secret ([GitHub Action guide](https://docs.expo.dev/eas-update/github-actions.md)).
2. Optionally add GitHub Environments `preview` and `production` with required reviewers.
3. Complete steps 2–5 of Option A.

**Pros.**

- One CI system; reuses `ci.yml` conventions such as pinned SHAs and zizmor.
- Can `needs:` the checks directly.
- Fully scriptable; no Workflows-minute bill.

**Cons.**

- You own the fingerprint and lookup glue.
- `--no-wait` builds cannot be followed by a TestFlight-group step in the same job without polling.
- Expo's ready-made subaction for this is explicitly "not yet ready for use".

### Option C: free GitHub macOS runners with `eas build --local` (Bluesky-style)

**How it works.** Same triggers as B, but the build runs on a GitHub macOS runner with `eas build --local --non-interactive --output build.ipa`, then `eas submit -p ios --path build.ipa --non-interactive`. Updates still go through `eas update`. Bluesky runs this (`runs-on: xcode-27-xlarge`, or `xcode-27` for test builds) ([build-submit-ios.yml](https://github.com/bluesky-social/social-app/blob/main/.github/workflows/build-submit-ios.yml), [eas-local-build action](https://github.com/bluesky-social/social-app/blob/main/.github/actions/eas-local-build/action.yml)).

```yaml
  build-ios:
    runs-on: xcode-27
    steps:
      # checkout, setup-bun, bun install, expo-github-action as in Option B
      - run: sudo xcode-select -s /Applications/Xcode_27.2.app
      - run: eas build -p ios --profile production --local --non-interactive --output "$RUNNER_TEMP/app.ipa"
      - run: eas submit -p ios --profile production --path "$RUNNER_TEMP/app.ipa" --non-interactive
```

**Cost.** $0 for standard runners in this public repository ([billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions)). Whether the preview `xcode-27` label counts as standard is **unverified**; `xcode-27-xlarge` is billed. Expo Update MAU is still billed by Expo.

**Owner setup.**

1. `EXPO_TOKEN` as in Option B.
2. Signing credentials stay managed by Expo (local builds download them) ([local builds](https://docs.expo.dev/build-reference/local-builds.md)).
3. App Store Connect API key for submit, as in Option A step 3.
4. Pick a fingerprint baseline approach. `get-build` and `build:list` will not see local builds (**unverified**), so Bluesky keeps its own baseline in a GitHub artifact ([bundle-deploy-eas-update.yml](https://github.com/bluesky-social/social-app/blob/main/.github/workflows/bundle-deploy-eas-update.yml)).

**Pros.**

- Cheapest at volume.
- Same Xcode the owner uses; full logs; no Expo build queue.

**Cons.**

- Most moving parts: runner images, the preview Xcode label, CocoaPods versions, the build-number counter (Bluesky reads it from the IPA because "a `--local` build does not advance" the remote counter, per their workflow comment).
- No caching.
- Secret-visibility Expo variables are unavailable.
- Build time comes out of GitHub queues.

### Comparison

| | A: Expo Workflows | B: Actions + Expo cloud | C: Actions + local build |
|---|---|---|---|
| Build-or-OTA decision | built-in jobs | own script | own script and baseline |
| Approvals and rollouts | `require-approval`, `update-rollout` | GitHub Environments, `eas update:edit` | same as B |
| TestFlight groups | `testflight` job | manual or extra tooling | fastlane or manual |
| Monthly cost at low volume | Free or Starter ($19) | Free or Starter | about $0 plus update MAU |
| Maintenance | lowest | medium | highest |

## Open-source examples

All were inspected on 2026-11-24 (latest push dates from the GitHub API).

| Repo | Mechanism | Triggers | Build vs OTA decision | Workflow file |
|---|---|---|---|---|
| [bluesky-social/social-app](https://github.com/bluesky-social/social-app) (Bluesky; pushed 2026-11-24) | GitHub Actions + `eas build --local` on `xcode-27-xlarge` / `xcode-27`; `eas submit`; fastlane for TestFlight groups. OTA publishes to Bluesky's own S3 update server ("denis"), not Expo Update | push to `main` (TestFlight channel); `workflow_dispatch` with channel, runtime version and build numbers for production | Bluesky's `fingerprint-native` action against a baseline artifact recorded after both native builds succeed; a `package.json` version change forces native builds | [bundle-deploy-eas-update.yml](https://github.com/bluesky-social/social-app/blob/main/.github/workflows/bundle-deploy-eas-update.yml), [build-submit-ios.yml](https://github.com/bluesky-social/social-app/blob/main/.github/workflows/build-submit-ios.yml) |
| [artsy/eigen](https://github.com/artsy/eigen) (Artsy; 2026-11-24) | GitHub Actions + fastlane on macOS runners for TestFlight; Expo Update from Actions | weekday cron and manual for betas; `hotfix-v*` push for canary updates; manual dispatch (canary, staging or production, rollout %) | `npx @expo/fingerprint` check workflow; production OTA requires a hotfix PR plus a canary of the same commit ("There is no override") | [deploy-expo-update.yml](https://github.com/artsy/eigen/blob/main/.github/workflows/deploy-expo-update.yml), [expo-fingerprint-check.yml](https://github.com/artsy/eigen/blob/main/.github/workflows/expo-fingerprint-check.yml), [build-deploy-ios-testflight.yml](https://github.com/artsy/eigen/blob/main/.github/workflows/build-deploy-ios-testflight.yml) |
| [SchroederNathan/clarity](https://github.com/SchroederNathan/clarity) (329 stars; 2026-11-24; Bun; iOS-first) | Expo Workflows | push to `main`, `workflow_dispatch` with `force_native`; PR previews only on a `preview-approved` label | `fingerprint` → `get-build` (store, production channel, completed builds only) → `build` + `testflight`, or `update` to `production`; bans repack for store binaries | [deploy-to-testflight.yml](https://github.com/SchroederNathan/clarity/blob/main/.eas/workflows/deploy-to-testflight.yml), [pr-preview-update.yml](https://github.com/SchroederNathan/clarity/blob/main/.eas/workflows/pr-preview-update.yml) |
| [brentvatne/euxy](https://github.com/brentvatne/euxy) (by an Expo maintainer; 2026-10-24; iOS-only) | Expo Workflows | push to `main` | fingerprint/get-build; forces a native build if the production channel is paused; submits to TestFlight | [deploy.yml](https://github.com/brentvatne/euxy/blob/main/.eas/workflows/deploy.yml) |
| [exactly/exa](https://github.com/exactly/exa) (Exa wallet; 2026-11-24) | Hybrid: Expo Workflows for builds, GitHub Actions + `expo-github-action@v9` for updates | tag `@exactly/mobile@*` (production); manual (beta) | Not fingerprint-driven: a release tag publishes `eas update --channel production` from Actions, and the Workflows release builds and submits after `require-approval` | [.eas/workflows/release.yaml](https://github.com/exactly/exa/blob/main/.eas/workflows/release.yaml), [.github/workflows/mobile-expo.yaml](https://github.com/exactly/exa/blob/main/.github/workflows/mobile-expo.yaml) |
| [shapeshift/mobile-app](https://github.com/shapeshift/mobile-app) (2026-11-17) | Expo Workflows (Expo's template, plus a Solana dApp Store profile) | push to `main` | fingerprint/get-build → build + submit, or update `production` | [build-and-deploy.yml](https://github.com/shapeshift/mobile-app/blob/main/.eas/workflows/build-and-deploy.yml) |
| [grokability/snipe-it-mobile](https://github.com/grokability/snipe-it-mobile) (Snipe-IT; 2026-11-24) | Expo Workflows | push to `testflight` branch; production workflow on `main` currently commented out ("Disabled during beta") | fingerprint/get-build against the `beta` profile only; inlines release number via `EXPO_PUBLIC_*` | [testflight.yml](https://github.com/grokability/snipe-it-mobile/blob/main/.eas/workflows/testflight.yml), [main.yml](https://github.com/grokability/snipe-it-mobile/blob/main/.eas/workflows/main.yml) |
| [obytes/react-native-template-obytes](https://github.com/obytes/react-native-template-obytes) (template; 2026-10-08) | GitHub Actions → `eas build --non-interactive --no-wait` | `workflow_dispatch` only | none (manual builds) | [eas-build-prod.yml](https://github.com/obytes/react-native-template-obytes/blob/main/.github/workflows/eas-build-prod.yml) |

Other repos checked:

- [keith-kurak/just-kana](https://github.com/keith-kurak/just-kana/blob/main/.eas/workflows/safe-continuous-deploy.yaml) (an Expo DevRel demo) shows fingerprint, then repack, then Maestro, then a production update. Its trigger is a placeholder branch, so it is not live.
- [standardnotes/app](https://github.com/standardnotes/app/blob/main/.github/workflows/mobile.release.prod.yml) uses fastlane on tag pushes. **Unverified** whether its mobile app is Expo-managed.
- [infinitered/ignite](https://github.com/infinitered/ignite) has no `.github/workflows` directory at its root, so it is not an example.

The examples were found with `gh api search/code -f q='get-build path:.eas/workflows'` (183 hits) and by checking known Expo apps.

## Open questions

1. Answered: the owner attached build 3, which can receive updates.
2. Answered: Expo Submit has uploaded three builds, and the internal group `Team (Expo)` exists.
3. Answered: one `PUBLIC` variable covers both `preview` and `production`.
4. Which Expo plan? Expected MAU decides between Free (1,000, no overage) and Starter.
5. Android: when will the Play listing exist? Its first upload must be manual.
6. **Unverified, verify before relying on them:**
   - whether `eas build --local` builds are visible to `get-build` and `build:list`
   - whether the `xcode-27` label is free on public repositories
   - whether the `fingerprint` and `get-build` jobs bill Workflows minutes
   - whether `sandbox` and `production` builds share a fingerprint
7. Should CI enforce the save-format rule by refusing a production OTA whose minimum reader version is higher than the target store build's?
8. Hermes: updates ship Hermes bytecode rather than JavaScript source. Apple and Google refer to "interpreted code" and do not mention bytecode, and no source says how they treat it. Expo's docs only say to follow the store rules ([Expo Update FAQ](https://docs.expo.dev/eas-update/introduction.md)). **Unverified.**

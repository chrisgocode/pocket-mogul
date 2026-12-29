# Usage analytics setup

The game sends usage events to PostHog when a build has `EXPO_PUBLIC_ANALYTICS`. Without it, nothing is sent and Settings shows no switch. What is sent, and why, is in the spec (AN01).

## 1. Create the project

1. Create a PostHog account and choose the US or EU region. The region can't be changed later without a new project.
2. In the project's settings, turn on **Discard client IP data**.
3. Copy the project API key. It starts with `phc_` and is safe to ship in an app. Never use a personal key (`phx_`).

## 2. Update the disclosures first

Do this before any store build has the key.

- **App Store Connect → App Privacy:** review the answers for usage data (product interaction), the random ID and purchase history, used for analytics. The game doesn't use them for tracking and doesn't connect them to a name or account.
- **Privacy policy** at `https://pocketfortune.chrisgo.dev/privacy/`: name PostHog, say what is sent, and say that Settings → Share usage data turns it off.
- Sharing is on by default. Some regions, including the EU, may require asking first. Decide this before releasing there.

## 3. Add the key

Set the variable in Expo's `preview` environment first, then in `production` once TestFlight events look right:

```json
{ "service": "posthog", "host": "https://us.i.posthog.com", "projectKey": "phc_..." }
```

Use `https://eu.i.posthog.com` for an EU project. The variable's visibility must be plain text or sensitive, not secret. A malformed value turns analytics off.

Every event has a `channel` property. Filter on `channel = production` to leave TestFlight out.

## 4. Build the charts

| Question | Chart |
|---|---|
| Where do new players stop? | Funnel: `session_started`, then `tutorial_step` with `number` 1, 2 and 3, then `goal_completed` |
| Do they come back? | Retention on `session_started` |
| How far were they when they left? | `session_ended`, broken down by `highestUnlockedTier` or `goalsCompleted` |
| Which offers sell? | Funnel: `store_opened`, `checkout_started`, `checkout_finished` with `outcome = delivered`, broken down by `productId` |
| Does a new price sell better? | `checkout_finished` with `outcome = delivered`, broken down by `displayPrice` |

For revenue totals, use RevenueCat or App Store Connect. Restored purchases and payments approved later don't appear as sales here.

## Change the service

Write another `UsageService` beside `src/infrastructure/postHogUsage.ts` and use it in `src/bootstrap/deviceUsage.ts`. Nothing else knows about PostHog.

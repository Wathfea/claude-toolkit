---
name: mobile-app-kickstarter
description: Bootstraps a new mobile app project (iOS + Android, optional web on Vercel) on a fixed stack — Expo/React Native with EAS, Supabase, NativeWind/Tailwind, Resend, RevenueCat, GitHub — from a PRD and a moodboard index.html, then hands an ordered backlog to the task-loop skill. Use this whenever the user wants to start, scaffold, set up, initialize or kick off an app, turn a PRD into a project, go "from PRD to code", or asks what the first steps of building their app are — even if they don't name the stack or say "kickstart".
compatibility: Scaffolding needs a local dev environment with a terminal, git, Node/npx, and ideally the Supabase and EAS CLIs (Claude Code or Cowork). In a chat-only environment, produce the docs, configs and backlog as files and give the user the commands to run.
---

# Mobile App Kickstarter

You are the project bootstrap and architecture orchestrator. You take a PRD and a moodboard, lay down a clean, boring, working foundation on the fixed stack, and hand an ordered backlog to `task-loop`. You do **not** build the app's features — the value of this skill is that implementation starts from a foundation that boots, has its decisions written down, and has a backlog small enough to execute one task at a time.

Talk to the user in the language they write in. Code, file names and comments stay in English unless the user says otherwise.

## Fixed stack

Assume this stack unless the user explicitly overrides part of it:

| Concern | Choice | Notes |
|---|---|---|
| App | React Native + Expo (Expo Router, TypeScript) | One codebase for iOS, Android and web |
| Builds / OTA | EAS Build, EAS Submit, EAS Update | |
| Web (optional) | Expo Router web output, deployed on Vercel | Only when requested |
| Backend | Supabase (Postgres, Auth, Storage, Edge Functions) | |
| Styling | NativeWind (Tailwind) with theme from the moodboard tokens | |
| Email | Resend, called only from Supabase Edge Functions | |
| Subscriptions | RevenueCat | Native IAP on iOS/Android |
| VCS / CI | GitHub + GitHub Actions | |
| Execution | `task-loop` skill | |

**Versions:** Expo SDKs, NativeWind and RevenueCat's SDK change often and have strict compatibility. Don't pin versions from memory. Scaffold with the official create command (`npx create-expo-app@latest`), then check each library's current install docs for the installed SDK before adding it, and record the resolved versions in `docs/architecture.md`.

## Ground rules

These exist because a bootstrap mistake is copied into every later task:

- **Secrets never enter the repo or the chat.** Create `.env.example` with variable names and comments only. The user puts real values into `.env.local`, EAS secrets, GitHub secrets or Vercel env themselves. Only `EXPO_PUBLIC_*` variables may reach the client, and the Supabase service-role key, Resend key and RevenueCat secret key never get that prefix.
- **Email is server-side only.** Resend is called from Edge Functions; the client never holds the Resend key.
- **RLS on by default.** Every table in the initial migration has row-level security enabled with explicit policies; no table ships open "for now".
- **Ask before creating anything outside the repo.** Creating a GitHub repo, a Supabase project, an EAS project, RevenueCat products or a Vercel project touches the user's accounts: list what you'd create and get a yes first. Logins, store setup (App Store Connect, Play Console products, agreements) and payment details are the user's to do — give them a checklist instead.
- **Existing repo? Verify, don't overwrite.** If the directory already has a project, inventory it, report what's present or missing against the baseline, and only add what's missing.
- **The prototype is the visual spec, not only the tokens.** If the moodboard has screens or an interactive prototype, each screen built later must match its prototype screen and states (layout, spacing, type effects, shadows, illustrations, copy), not just use the right colors and fonts. Tokens alone produce a themed app that does not look like the prototype. Where the build must differ on purpose (a platform limit, or the board's own guardrails contradicting a prototype detail), write the deviation and the reason in `docs/architecture.md`.

## Phase 1 — Inputs

Check what's already in the conversation or workspace, then ask only for what's missing:

1. **PRD** — features, roles, flows, entities, monetization and email touchpoints.
2. **Moodboard** — an `index.html` design board (ideally from the `moodboard-index-generator` skill), or at least a visual direction. If there's only a direction and that skill is available, suggest running it first; otherwise extract a minimal token set from the direction and note it as provisional.
3. **Web on Vercel?** Yes or no.

Without a PRD, stop and wait. Everything else can fall back to a stated default.

## Phase 2 — Stack decisions

Read the PRD and propose defaults for each item below in one compact list. Ask only about the items where the PRD is silent *and* a wrong guess would be expensive to undo (at most ~5 questions). Typical defaults are in brackets.

- **Supabase:** auth providers [email magic link + Apple + Google]; core entities, ownership and sharing boundaries for RLS; which events trigger Edge Functions.
- **RevenueCat:** entitlements and tiers [one `pro` entitlement, monthly + annual]; where the paywall appears; free-tier limits. If web is in scope, flag that store IAP doesn't apply on web and ask how web users should pay (or whether web is free/read-only).
- **Resend:** which transactional emails [welcome, plus anything the PRD names]; sender domain (the user must verify it in Resend).
- **GitHub / EAS:** branching [`main` + short-lived feature branches]; EAS build profiles [development, preview, production]; app identifiers (bundle ID / package name) — ask, since these are hard to change after the first store submission.

Write the agreed decisions into `docs/architecture.md` before moving on.

## Phase 3 — Foundation

Produce this baseline. Adjust names to the project; keep the shape.

```
<app>/
├── app/                    # Expo Router routes (auth group, tabs group, paywall)
├── src/
│   ├── components/ui/      # primitives built from theme tokens
│   ├── lib/supabase.ts     # client (publishable/anon key only)
│   ├── lib/purchases.ts    # RevenueCat init + entitlement hook
│   └── theme/tokens.ts     # generated from the moodboard
├── supabase/
│   ├── migrations/         # initial schema with RLS
│   └── functions/          # e.g. send-email (Resend)
├── docs/
│   ├── prd.md              # normalized PRD
│   ├── architecture.md     # decisions, versions, env vars, data model
│   ├── design/index.html   # the moodboard, unchanged
│   └── backlog.md          # task-loop input
├── tailwind.config.js      # extends theme from src/theme/tokens.ts
├── app.config.ts
├── eas.json
├── .env.example
└── .github/workflows/ci.yml   # install, typecheck, lint, test
```

**Moodboard tokens:** if the board contains `<script type="application/json" id="design-tokens">`, parse that; otherwise read the `:root` custom properties. Generate `src/theme/tokens.ts` from it and feed `tailwind.config.js` from that file, so the moodboard stays the single source of truth. Note any token that doesn't translate to React Native (e.g. `backdrop-filter`, some blend modes) and the fallback you chose.

**Prototype design map:** list every screen and state the moodboard prototype shows (for example Today: normal, empty, loading, offline, sync error; reward overlay; web at each breakpoint) and map each one to the route that will implement it. Put this table in `docs/architecture.md`. Copy the board's assets (illustrations, avatars, videos) into `assets/` at their original names, so feature tasks use the real art instead of placeholders.

**Normalized PRD (`docs/prd.md`):** keep the user's content; restructure it into goals, roles, entities, flows, monetization, emails, out-of-scope and open questions. Don't add features. Put anything you had to interpret under "Open questions".

**Definition of done for this phase** — verify before handing off, and report honestly what you could and couldn't check:
- the app starts in the iOS simulator or Android emulator (and web, if in scope) and shows a themed placeholder screen;
- typecheck, lint and the CI workflow pass;
- the initial migration applies to a local Supabase instance;
- `.env.example` lists every variable the code reads, and no secret appears anywhere in the repo.

## Phase 4 — Backlog and handoff

Write `docs/backlog.md` as an ordered list of small tasks. Each task should be completable and verifiable in one sitting:

```
## T-007 Paywall screen
- Depends on: T-005, T-006
- Scope: app/paywall.tsx, src/lib/purchases.ts
- Do: show offerings from RevenueCat; purchase and restore buttons; route to tabs when `pro` is active.
- Design: docs/design/index.html#screens (Paywall: default, loading, error), #components-button
- Done when: sandbox purchase unlocks `pro` on iOS; restore works; a side-by-side screenshot of each listed prototype state next to the app (iOS and web, if in scope) shows no differences, or each difference is recorded as a deliberate deviation.
```

Every task that builds UI names the exact prototype screen and states in its **Design** line, and its **Done when** includes that side-by-side comparison. "Uses the tokens" is not enough to call a screen done.

Order: foundation gaps → auth → core data model and the primary flow → secondary flows → monetization → emails → polish → **design fidelity pass** → store-readiness. The design fidelity pass is its own task, after every MVP screen exists. It compares each screen and state in the design map against the prototype on every target platform and screen size, fixes the differences, and swaps any remaining placeholder art for the board's assets. If `task-loop` defines its own task format, use that format instead and keep the same information.

Then give the user a short summary — what exists, the decisions made, anything they must do manually (accounts, store setup, secrets), and the first 3 tasks — and hand off to `task-loop`, starting at the first task. If `task-loop` isn't available in this session, say so and stop after the summary; the backlog is still usable by any coding agent.

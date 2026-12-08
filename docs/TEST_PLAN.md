# Queueless: Test plan

Every test from [`docs/IMPLEMENTATION_PLAN.md`](IMPLEMENTATION_PLAN.md) §13, with the type of test, who owns it and where it stands. Kept by Elias (QA, issues #10 and #21).
Update the **Status** column in the PR that adds or finishes a test.

**Status key:** ✅ automated test exists and passes · 🖐 manual check, run on the live link before the final demo · ⏳ not built yet

## How to run the checks

Run these from the repo root (Node 20.19+; the proposed CI workflow uses Node 22). The full workflow is in [PR #38](https://github.com/mpho09/Queueless/pull/38) and is not yet merged into the upstream `main` branch. Until it is merged, `main` only checks merge-conflict markers and JSON validity.

| Command | What it does | In CI |
|---|---|---|
| `npm run lint` | ESLint on `client/`, `server/` and `api/` ([`eslint.config.mjs`](../eslint.config.mjs)) | PR #38 — pending merge |
| `npm run typecheck` | TypeScript checks the JavaScript (`tsc --noEmit`, [`tsconfig.json`](../tsconfig.json)): all of `client/src`, `server/src` and `api/` | PR #38 — pending merge |
| `npm test` | Client tests (Jest + Testing Library), then server tests (`node --test` + mocked Supabase) | PR #38 — pending merge |
| `npm run build` | Vite build of the client into `client/dist` | PR #38 — pending merge |
| `npm run db:test` | Database tests (pgTAP, `supabase/tests/`) against the hosted Supabase. Tech Lead only | — (see gaps) |

Recorded validation on the CI work branch (8 Dec 2026): lint 0 errors, typecheck 0 errors, **294 client + 67 server tests pass**, build OK. Re-run and retain the GitHub Actions result after PR #38 is merged.

## §13 tests

| ID | What it checks | Type | Where | Owner issue | Status |
|---|---|---|---|---|---|
| T-US1-1 | Search "White Sugar 2kg" → S2 lists store prices, lowest first | Manual + automated (SQL) | `supabase/tests/search.test.sql`; manual on live link | #11 | ✅ SQL · 🖐 manual |
| T-US1-2 | No matches → exact "No products found…" message | Automated (component) | `screens/mpho/__tests__/SearchResults.test.jsx` | #11 | ✅ |
| T-US2-1 | Add 3 items → badge increments → S4 totals correct (Shoprite R98.97, Pick n Pay R102.97, Checkers R55.98 "Missing 1 Item") | Manual + automated | `__tests__/basketTotals.test.js`, `__tests__/Basket.test.jsx` | #16 | ✅ · 🖐 manual |
| T-US2-2 | Network failure while adding → "Action failed…" | Manual + automated | `__tests__/AddToBasketButton.test.jsx` | #16 | ✅ · 🖐 manual |
| T-US3-1 | S3 → Report Queue Status → "Long Line" → Confirm → back on S3 with the thank-you toast | Manual + automated (component) | `screens/elias/__tests__/ReportSubmission.test.jsx` | #18 | ✅ · 🖐 manual (needs a verified log-in on the live link) |
| T-US3-2 | 6th queue report in 60 min → BR2 message | Automated (SQL + component) | `supabase/tests/reports.test.sql`, `ReportSubmission.test.jsx` | #18 | ✅ |
| BR1 | 47 h → no badge; 49 h → "Unverified for 2 days" | Automated (Jest) | `screens/mpho/__tests__/priceAge.test.js` | #11 | ✅ |
| BR2 | 5 queue OK / 6th blocked; 3 price OK / 4th blocked; limit resets after 60 min; backdating can't dodge it | Automated (SQL) | `supabase/tests/reports.test.sql` | #18 | ✅ |
| BR3 | Store with a missing item is never "Cheapest"; sums only available items; saving R4.00 | Automated (Jest) | `__tests__/basketTotals.test.js` | #16 | ✅ |
| BR4 | Weights 0 min = 0.8, 15 min = 0.8, 67.5 min = 0.4, 120 min = 0; no reports → Unknown | Automated (Jest + SQL) | `screens/mpho/__tests__/queueDecay.test.js`, `supabase/tests/queue_view.test.sql` | #12 | ✅ |
| D4 | Two matching reports → both verified, +10 points each; own reports and >50 km reports never verify | Automated (SQL) | `supabase/tests/reports.test.sql` | #18 | ✅ |
| Validation: price | `34.99` valid; `34.999`, `-1`, `abc` invalid | Automated (Jest) | `__tests__/validation.test.js` | #18 | ✅ |
| Validation: password | 8+ characters, 1 uppercase, 1 number; typed text is kept | Automated (Jest) | `__tests__/validation.test.js`, `screens/kabelo/__tests__/accountScreens.test.jsx` | #14 | ✅ |
| Format | `R1,234.50`, `12 Mar 2026`, `14:05` SAST | Automated (Jest) | `__tests__/format.test.js` | #9 | ✅ |
| Auth | Wrong password → "Incorrect email or password."; reset link valid 1 h; unverified user can't write; API returns 401 without a token | Manual + automated | `accountScreens.test.jsx`, `server/tests/requireUser.test.js`, `supabase/tests/rls.test.sql` | #14 | ✅ · 🖐 real email on live link |
| RLS | RLS on for every table; guests read public tables only; users see only their own profile, basket, notifications; Retailers can't report | Automated (SQL) | `supabase/tests/rls.test.sql`, `reports.test.sql` | #8 | ✅ |
| Edge cases (PRD §6.2) | Missing price, location mismatch (> 50 km), live price update, session expiry mid-edit | Manual + automated | `ReportSubmission.test.jsx` (location), `SavingsAuth.test.jsx` (session expiry) | #11, #18, #20 | ✅ partly · 🖐 live price update |
| Quality (PRD §12.1) | Lighthouse mobile perf ≥ 80, a11y ≥ 95; content or skeleton < 2 s on Fast 3G; offline S2/S3/S4 with saves disabled; 360 / 768 / 1200px in Chrome, Safari, Edge; badge contrast (D5) | Manual (Phase 8) | Checklist below | #21 | 🖐 |

Other automated tests that are not in §13: S1 Home, the suburb selector and suburbs API, Stores list, Savings screen + API + change email, notifications, basket sync to the account, offline banner, queue badge, nav items, account deletion and the price-drop job (server and SQL), profile created on sign-up.

## Manual launch checklist (run on the live link before the demo)

Fill in the result and date, and attach screenshots to the PR or the README.

| Check | How | Result |
|---|---|---|
| Live link opens S1 in a private window | https://queueless-copilot.vercel.app/ | |
| `/api/health` returns `ok` with `"database":"configured"` | open the URL | |
| Refresh on `/basket` loads the page (no 404) | browser refresh | |
| T-US1-1, T-US2-1, T-US3-1 end to end | follow the steps above with a test log-in | |
| Sign up → verify email → log in → log out | real email address | |
| Offline: S2, S3, S4 render from cache; save buttons disabled | DevTools → Network → Offline | |
| Lighthouse mobile: perf ≥ 80, a11y ≥ 95 | DevTools → Lighthouse → Mobile | |
| Content or skeleton < 2 s | DevTools → Network → Fast 3G | |
| Layout at 360, 768, 1200px in Chrome, Safari, Edge | responsive mode + each browser | |
| Badge contrast (D5) | DevTools contrast checker on each queue/stock badge | |

Bugs found here are logged as new Issues with the `testing` label.

## What the checks don't cover yet

These are known gaps, not hidden failures.

- **Lint warnings (8).** Three newer React rules are *warnings* so existing code passes: `react-hooks/purity` (`Date.now()` during render in `Basket.jsx`, `Home.jsx`), `react-hooks/set-state-in-effect` (`SearchResults.jsx`, `Savings.jsx`) and `react-hooks/refs` (`Savings.jsx`). Each owner can fix their file, then the rule goes back to *error* in `eslint.config.mjs`. There are also two fast-refresh warnings (`QueueBadge.jsx`, `AuthLayout.jsx`).
- **Typecheck is lenient.** It covers every source file, but `strict` is off and some JSDoc types use `any`. Test files (`__tests__/`, `server/tests/`) are not type-checked because their mocks aren't typed; they are still run by `npm test`.
- **Lockfile check before merge.** Confirm `package-lock.json` contains the lint/typecheck dependencies and that `npm ci` succeeds from a clean checkout before merging PR #38.
- **Database tests are not in CI.** They need Docker (`supabase start`) or the hosted project's keys. Adding a second CI job with `supabase start` + `supabase test db` is a follow-up with Mpho.

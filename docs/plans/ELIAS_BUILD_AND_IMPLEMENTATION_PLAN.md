# Elias: Build and Implementation Plan

**Team:** CoPilot · **Project:** Queueless · **Member:** Elias Mtisie ([@eliasmtisie4321](https://github.com/eliasmtisie4321))
**Roles:** QA lead, DevOps, Full-stack developer (F3 Reports)
**Version:** v2 (re-work, 8 Dec 2026) · **Related:** [PRD](../PRD.md) · [Team Implementation Plan](../IMPLEMENTATION_PLAN.md) · [Test Plan](../TEST_PLAN.md)

This is my part of the team plan: what I own, how I build it (build plan), and how each piece works in the code (implementation plan). The team plan stays the single source of truth for shared decisions (D1–D16) and business rules (BR1–BR4, D4).

---

## 1. What I own

| Issue | Feature | Type | Status |
|---|---|---|---|
| [#15](https://github.com/mpho09/Queueless/issues/15) | Deploy `main` to Vercel, auto-redeploy on every merge, preview links on PRs | DevOps | ✅ Merged (#37); docs in #51 and this re-work |
| [#18](https://github.com/mpho09/Queueless/issues/18) | **F3 Reports end-to-end:** S5 Report Submission screen + database rules (BR2 throttling, D4 verification + points, verified price/stock applied to listings) | Must feature | ✅ Merged (#35) |
| [#10](https://github.com/mpho09/Queueless/issues/10) | **Real CI:** lint, typecheck, test and build on every PR, plus the test plan | DevOps / QA | 🔁 Re-worked on current `main` (this PR, replaces #38) |
| [#21](https://github.com/mpho09/Queueless/issues/21) | Test plan, launch QA and final README | QA | 🔁 `docs/TEST_PLAN.md` + README Tests section (this PR); manual launch checklist to run on the live link |

**User story (US3):** as a shopper at a store, I report how long the queue is (or a price or stock change), so other shoppers know before they go.

---

## 2. Build plan

How I build, in order. Each step ends with something that runs and passes its tests.

### 2.1 Way of working (every issue)

1. Move the card to **In Progress**; branch from an up-to-date `main`: `feature/<issue>-<short-name>`.
2. **Tests first (TDD)**, then the code. Small commits: `feat: … (#<issue>)`.
3. Locally: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` all pass.
4. PR from my own account with `Closes #<issue>`, what/why, how I tested, screenshots (360px + 1200px) for UI.
5. One teammate reviews (approves with a comment saying what they checked) and **they** merge. Never self-merge.
6. Check the change on the Vercel live link after the auto-deploy.

### 2.2 Build order and timeline

| # | Step | Depends on | Output | Done |
|---|---|---|---|---|
| 1 | **Deploy first (#15):** split Express into `server/src/app.js` + `index.js`, add `api/index.js` and `vercel.json`, connect Vercel to the repo, add env vars | — | Live link + `/api/health` | ✅ before Checkpoint 3 (16 Nov) |
| 2 | **CI v1 (#10):** ESLint, `tsc` typecheck, client + server tests, build in the `check` job | #15 | PR #38 (review: changes requested) | ✅ 16 Nov |
| 3 | **Report rules in the database (#18 backend):** `report_triggers` migration + pgTAP tests | #8 tables, #14 profiles | BR2 + D4 enforced in Postgres | ✅ |
| 4 | **S5 screen (#18 frontend):** `ReportSubmission`, `QueueTile`, `useSubmitReport`, `ReportApi`, price validation, 50 km check, Stores list | step 3, #12 S3 entry point | `/stores/:storeId/report` | ✅ Final (20 Nov) |
| 5 | **Re-work CI (#10)** on today's `main`: typecheck covers all of `client/src` (review point 1), fix the type/lint errors it finds, keep job name `check` | step 2 | Green CI that blocks bad code | ✅ 8 Dec |
| 6 | **Test plan + README (#21):** `docs/TEST_PLAN.md` mapping every §13 test to its file, owner and status; README Tests/CI section | step 5 | Docs PR | ✅ 8 Dec |
| 7 | **Launch QA (#21):** run the manual checklist in `TEST_PLAN.md` on the live link (Lighthouse, Fast 3G, offline, 360/768/1200px, contrast), log bugs as `testing` Issues | step 6 merged | Results + screenshots | ⏳ before 9 Dec 10:00 |
| 8 | **Proof CI blocks:** throwaway PR with a failing test → screenshot red `check` + disabled merge button → close it | step 5 merged | Screenshot in the #10 PR | ⏳ before 9 Dec 10:00 |

### 2.3 Risks and how I handle them

| Risk | Impact | Plan |
|---|---|---|
| CI turns red on teammates' existing code | Nobody can merge | New React lint rules start as **warnings** with a TODO naming the file owner; typecheck starts with `strict: false` |
| Shoppers spam reports or call the API directly | Bad queue data | Limits live in a **database trigger**, not only the UI, so they can't be bypassed |
| Client sends a backdated `created_at` or `is_verified = true` | BR2 bypass / fake verification | The trigger overwrites both on every insert (tested in SQL) |
| Secrets leak | Security / POPIA | Keys only in Vercel env vars; `SUPABASE_SERVICE_ROLE_KEY` server-only; nothing in the repo |
| Database tests need Docker or hosted keys | Not run in CI | Run with `npm run db:test` by the Tech Lead; CI job is a documented follow-up |

---

## 3. Implementation plan

### 3.1 Architecture of my parts

```
Browser (React, Vite)                      Vercel                          Supabase (Postgres)
──────────────────────                     ──────                          ───────────────────
S3 Store Details ─▶ S5 ReportSubmission    client/dist (static)            report_logs
   useSubmitReport ─▶ ReportApi ──────────────────────────────────────────▶  BEFORE INSERT: check_report_before_insert (BR2, input checks)
                                                                            AFTER  INSERT: verify_matching_reports (D4, +10 pts, update listings)
                                           /api/* ─▶ api/index.js           RLS: only verified Shoppers insert
                                                     └▶ server/src/app.js
GitHub PR ─▶ Actions "check": lint → typecheck → test → build ─▶ merge ─▶ Vercel auto-deploy
```

### 3.2 F3 Reports (#18)

**Database: `supabase/migrations/20261116051001_report_triggers.sql`**

| Rule | How it's implemented |
|---|---|
| BR2 throttling | `before insert` trigger `check_report_before_insert()` counts the user's reports for that store in the last 60 minutes: **max 5 Queue**, **max 3 Price/Stock**. Over the limit raises `BR2_LIMIT` with `detail` = `queue` or `price`, so the app picks the right message |
| Anti-bypass | The same trigger sets `created_at := now()` and `is_verified := false`, so a client can't backdate or self-verify |
| Input checks | Queue value ∈ `none/short/moderate/long`; price matches `^[0-9]{1,8}(\.[0-9]{1,2})?$` and > 0; stock ∈ `In Stock/Limited Stock/Out of Stock`; else `INVALID_REPORT` |
| D4 verification | `after insert` trigger `verify_matching_reports()`: a matching report from **another** shopper for the same store within 30 minutes (same queue level, or price within R0.50) marks both verified and gives each **+10 points** + a notification |
| Apply verified data | A verified price or stock report updates `listings` |
| Location mismatch | Reports flagged > 50 km away are saved but never verified |
| Permissions | RLS (from #8): only verified Shoppers insert; Retailers and unverified users get "You can't do that." Trigger functions are `security definer` with `execute` revoked from clients |

**Frontend: `client/src/screens/elias/`**

| File | Responsibility |
|---|---|
| `ReportSubmission.jsx` | S5 page at `/stores/:storeId/report`: Queue / Price / Stock tabs, Confirm button, error banners, disabled when offline or over the limit; guests see the log-in sheet |
| `QueueTile.jsx` | One of the four queue options, using the same labels as `QueueBadge` |
| `useSubmitReport.js` | Sends the report, maps errors (`QUEUE_LIMIT`, `PRICE_LIMIT`, `FORBIDDEN`, offline) to the exact texts in `lib/messages.js`, then navigates back to S3 with the thank-you toast |
| `ReportApi.js` | Supabase calls (store, listings, insert) and the browser location lookup; RLS and triggers stay in charge |
| `StoresList.jsx` | `/stores`: every store, linking to its S3 |
| `utils/validation.js` → `isValidPrice()` | `34.99` valid; `34.999`, `-1`, `abc` invalid |
| `utils/distance.js` → `isTooFarFromStore()` | Haversine distance; > 50 km shows "Location mismatch alert" but still saves (unverified) |

### 3.3 Deployment (#15)

| Piece | Implementation |
|---|---|
| Client | `npm run build` → `client/dist`, served statically by Vercel |
| API | `api/index.js` exports the Express app from `server/src/app.js`; `vercel.json` rewrites `/api/(.*)` → `/api` |
| SPA routes | Rewrite `/((?!api/).*)` → `/index.html`, so refreshing `/basket` works |
| Cron | `vercel.json` runs `/api/jobs/price-drop` daily at 06:00 UTC |
| Env vars | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (client, build time); `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (server only) in Vercel settings |
| Check | `https://queueless-copilot.vercel.app/api/health` → `ok`, `"database":"configured"` |

### 3.4 Real CI (#10), re-worked

| Piece | Implementation |
|---|---|
| Workflow | `.github/workflows/ci.yml`, one job named **`check`** (required by the "Protect main" ruleset): conflict markers → JSON validity → Node 22 + npm cache → install → lint → typecheck → test → build. Install uses `npm ci` from the committed `package-lock.json`, so every run gets the same versions |
| Lint | `eslint.config.mjs` (flat config): `@eslint/js` recommended + `react-hooks` + `react-refresh` for the client; Node globals for `server/` and `api/`; Jest globals for tests |
| Typecheck | `tsconfig.json` with `allowJs` + `checkJs`, `strict: false`. **Includes all of `client/src`, `server/src` and `api/`**, so new files are checked automatically (fixes the review on #38). Errors found were fixed with JSDoc types only, no behaviour change |
| Tests | Root `npm test` runs client Jest, then server `node --test` (works on Node 20 and 22, as the review asked) |
| Proven to block | A type error in `screens/mpho/searchApi.js` fails `typecheck`; an unused variable fails `lint` |

### 3.5 Testing (#21)

Full mapping is in [`docs/TEST_PLAN.md`](../TEST_PLAN.md). For my own features:

| Test | Type | File |
|---|---|---|
| T-US3-1: Long Line → Confirm → back on S3 with the thank-you toast | Component + manual | `screens/elias/__tests__/ReportSubmission.test.jsx` |
| T-US3-2 / BR2: 6th queue report and 4th price update blocked; window resets after 60 min; backdating can't dodge it | SQL (pgTAP) | `supabase/tests/reports.test.sql` |
| D4: two matching reports → both verified, +10 points; own reports and > 50 km never verify | SQL (pgTAP) | `supabase/tests/reports.test.sql` |
| Price validation | Jest | `__tests__/validation.test.js` |
| 50 km check | Jest | `__tests__/distance.test.js`, `ReportSubmission.test.jsx` |
| `/api/health` | `node --test` | `server/tests/app.test.js` |

---

## 4. Definition of done for this re-work

- [x] CI runs lint, typecheck, test and build on every PR; all four pass locally from the repo root
- [x] Typecheck covers every client source file (review on #38)
- [x] `docs/TEST_PLAN.md` lists every §13 test with its file, owner issue and status
- [x] README Tests section and Known issues updated
- [x] Regenerate and commit `package-lock.json`, and switch CI back to `npm ci` (f8aa0b4)
- [ ] Update D15 in the team plan to say Vercel (#15)
- [ ] Teammate reviews and merges the PR; CI is green on GitHub
- [x] Screenshot of a throwaway PR with a red `check` and disabled merge button added to the PR (#63)
- [ ] Manual launch checklist run on the live link, results filled in

# Queueless — Build Report

**Submission date:** 8 December 2026  
**Team:** CoPilot  
**Repository:** [mpho09/Queueless](https://github.com/mpho09/Queueless)  
**Live application:** [https://queueless-copilot.vercel.app/](https://queueless-copilot.vercel.app/)

## 1. Build objective

Queueless is a mobile-first shopping companion for South African shoppers. It helps people compare product prices across nearby stores, check stock and queue information, assemble a cross-store basket, and make a more informed shopping decision before travelling to a store.

The build addresses three practical problems:

- Shoppers may travel to a store without knowing whether an item is available.
- Prices differ between nearby branches, making it difficult to identify the cheapest complete basket.
- Queue conditions are not visible until a shopper arrives at the store.

## 2. Product scope

| Priority | Capability | Delivered implementation |
|---|---|---|
| Must | Accounts | Sign-up, login, email verification, password recovery and privacy flow |
| Must | Product search and price comparison | Search results ranked by store price, stock and price-age indicators |
| Must | Store details and queue status | Store detail view with queue status derived from recent reports |
| Must | Cross-store basket | Basket totals by store, missing-item handling, cheapest complete basket and account sync |
| Must | Queue/price/stock reports | Report Submission screen with input validation and database-side throttling/verification |
| Should | Suburb preference | Suburb selector, suburbs directory and saved preference |
| Should | Savings dashboard | Savings history, reward points, activity and notifications |
| Should | Price-drop email | Price-drop rule, email helper and scheduled Vercel Cron endpoint |
| Deferred | Admin/Retailer dashboards | Excluded from the MVP scope |
| Deferred | Three.js experience | Future enhancement, not required for the current MVP |

## 3. System architecture

The application uses a separated client, API and managed database architecture.

```text
Shopper's browser
   |
   | React 19 + Vite (static client)
   | Supabase anon key + Row Level Security
   v
Supabase Auth / PostgreSQL
   ^
   | privileged server-side operations
   |
Vercel /api/*
   |
   v
Express 5 serverless entry point
   |
   +-- account and savings routes
   +-- report and suburb-related API operations
   +-- scheduled price-drop job
```

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | React 19, Vite 8, JavaScript, Tailwind CSS | Responsive user interface, screen navigation, forms and client-side state |
| API | Node.js, Express 5 | Authenticated server routes, privileged operations and scheduled jobs |
| Database | Supabase PostgreSQL | Stores, products, listings, reports, baskets, savings and user profiles |
| Authentication | Supabase Auth | User identity, sessions, verification and password recovery |
| Access control | PostgreSQL Row Level Security | Restricts access to user-owned and permitted records |
| Hosting | Vercel | Static client hosting, API serverless function and scheduled job |
| Quality | Jest, node:test, pgTAP, GitHub Actions | Unit/component, server and database tests; automated checks |

**Deployment decision:** the live topology is Vercel static hosting for `client/dist`, with Express exposed through `api/index.js` and `server/src/app.js`. Supabase hosts the database and authentication. This supersedes the older single-Node-service proposal in the first implementation-plan draft.

## 4. Main user journeys

1. **Discover:** shopper opens Home, chooses a suburb and searches for a product.
2. **Compare:** Search Results displays matching products and store prices, ordered from lowest price, with stock and price-age context.
3. **Inspect:** shopper opens Store Details and checks the store's queue status.
4. **Plan:** shopper adds products to the basket and compares totals across stores, including stores missing one or more items.
5. **Contribute:** an authenticated shopper submits a queue, price or stock report. Database rules limit excessive submissions and support report verification.
6. **Track:** shopper views savings, reports, points and notifications in the Savings area.

## 5. Important business and security rules

- **Price age (BR1):** prices older than 48 hours are labelled unverified.
- **Report throttling (BR2):** database-side limits prevent a user from exceeding the queue and price-report submission thresholds in the rolling time window.
- **Basket totals (BR3):** stores missing basket items are not presented as the cheapest complete option.
- **Queue decay (BR4):** older queue reports contribute less to the current queue estimate.
- **Report verification (D4):** matching reports can be verified and reward points can be applied according to the database rule.
- **Authentication:** Supabase Auth handles credentials; the service-role key remains server-side and must never be exposed to the browser.
- **Row Level Security:** database policies restrict private records to their owners and permitted roles.
- **Privacy:** the application includes a privacy flow and should be operated in line with POPIA requirements.

## 6. Build and run instructions

Prerequisites: Node.js 20.19 or later, npm, Git, and access to the team's Supabase project.

```bash
git clone https://github.com/mpho09/Queueless.git
cd Queueless
npm install
cp server/.env.example server/.env
cp client/.env.example client/.env
npm run dev
```

Configure the environment files locally using the Supabase project values supplied by the Tech Lead. Never commit `.env` files or the service-role key.

| Command | Purpose |
|---|---|
| `npm run dev` | Start the client and API for local development |
| `npm test` | Run client and server automated tests |
| `npm run build` | Build the client into `client/dist` |
| `npm run db:check` | Preview pending database migrations |
| `npm run db:push` | Apply reviewed migrations to the linked Supabase project |
| `npm run db:test` | Run pgTAP database tests against the configured project |

The lint and typecheck scripts and the complete GitHub Actions quality gate are part of the CI work proposed in [PR #38](https://github.com/mpho09/Queueless/pull/38). They should only be treated as enforced on `main` after that PR is reviewed, merged and verified.

## 7. Verification and test evidence

The QA matrix is maintained in [docs/TEST_PLAN.md](TEST_PLAN.md). It maps implementation-plan §13 checks to automated/manual test type, owner issue, test location and status.

The latest submitted test-plan record reports a run dated 8 December 2026 with 294 client tests and 67 server tests passing, with lint, typecheck and build checks passing on the CI-work branch. This is branch-level evidence, not proof that the same checks are already enforced on the upstream `main` branch.

Database test coverage includes report rules, Row Level Security, search, queue view, savings and account-related database behaviour. The Tech Lead should confirm the hosted migrations are current before the production demonstration.

## 8. Deployment and environment configuration

The live application is hosted at [queueless-copilot.vercel.app](https://queueless-copilot.vercel.app/).

| Configuration | Purpose | Exposure |
|---|---|---|
| `VITE_SUPABASE_URL` | Client Supabase endpoint | Browser-visible |
| `VITE_SUPABASE_ANON_KEY` | Client Supabase access under RLS | Browser-visible |
| `SUPABASE_URL` | Server Supabase endpoint | Server only |
| `SUPABASE_SERVICE_ROLE_KEY` | Privileged server database operations | Secret; server only |
| `CRON_SECRET` | Authorises scheduled price-drop endpoint | Secret; server only |
| `RESEND_API_KEY` | Sends application emails | Secret; server only |
| `APP_URL` | Builds links in application emails | Server configuration |
| `EMAIL_FROM` | Configures the sender identity | Server configuration |

Vercel should be configured for the repository root, with production and preview environment variables set in the Vercel dashboard. Never place production secrets in GitHub source files, screenshots or the README.

## 9. Known limitations and final acceptance work

The following checks must be completed and evidenced before calling the release fully QA-signed-off:

- Confirm live sign-up, email verification, login and password reset using a real test inbox.
- Submit a report using a verified shopper account and confirm the hosted database records it correctly.
- Verify the production API health response and refresh a nested route such as `/basket`.
- Confirm offline cached screens and disabled write actions.
- Record Lighthouse mobile performance and accessibility scores against the project targets.
- Check 360px, 768px and 1200px layouts and browser coverage.
- Record badge contrast results.
- Merge and verify the real CI workflow after teammate review.

Admin/Retailer dashboards and the Three.js experience are deliberately outside the MVP. They should be planned as later work rather than represented as incomplete Must features.

## 10. Source-of-truth project artefacts

- [Product Requirements Document](PRD.md)
- [Implementation Plan](IMPLEMENTATION_PLAN.md)
- [QA Test Plan](TEST_PLAN.md)
- [Stitch designs](designs/)
- [GitHub Issues and pull requests](https://github.com/mpho09/Queueless/issues)
- [Project board](https://github.com/users/mpho09/projects/1)

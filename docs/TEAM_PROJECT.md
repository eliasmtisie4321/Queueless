# Queueless — Team Project Report

**Team:** CoPilot  
**Submission date:** 8 December 2026  
**Repository:** [mpho09/Queueless](https://github.com/mpho09/Queueless)  
**Product:** Queueless

## 1. Project overview

Queueless is a mobile-first shopping companion designed to help South African shoppers compare prices, check stock availability, view reported checkout queues and plan a cheaper complete basket before travelling to a store.

The project responds to a practical problem: shoppers often spend time and money visiting stores without knowing whether products are available, whether another nearby branch is cheaper, or how long the checkout queue may be.

## 2. Team objective and solution

The team set out to deliver a usable MVP with:

- Product search and price comparison.
- Store details and queue visibility.
- Cross-store basket comparison.
- Community-submitted queue, price and stock reports.
- User accounts and saved preferences.
- Savings tracking and notifications.

The MVP uses a shared React frontend, Express API and Supabase backend. The interface is informed by the team's Stitch design boards and the implementation is organised through GitHub issues and pull requests.

## 3. Team roles and individual contributions

| Team member | Assigned role | Delivered contribution |
|---|---|---|
| Mpho (@mpho09) | Tech Lead, Backend Developer | Database schema, seed data and RLS; product search function; Store Details and queue view; profile creation on sign-up; live data safeguards |
| Joy (@jjmolomo17-tech) | Product Owner, Frontend & Backend Developer | Suburb selector, suburbs directory and saved suburb preference API; product requirements and acceptance criteria |
| Refilwe (@Ref-DevSa) | Frontend Developer, Designer | Home screen foundation, basket, savings dashboard, account basket sync, notifications, account deletion and scheduled price-drop email |
| Elias (@eliasmtisie4321) | QA Lead, DevOps, Frontend Developer | Report Submission screen and report validation; deployment to Vercel; CI pipeline implementation; test plan, QA matrix and release documentation |
| Kabelo (@kabelomathapo6-lab) | Designer, Frontend Developer | Midnight Lagoon visual refresh; authentication helpers; account screens, password reset and privacy flow |

The evidence links for individual work are maintained in the [repository pull requests](https://github.com/mpho09/Queueless/pulls). Contributions should be assessed against the merged PRs and issue history rather than inferred from job titles alone.

## 4. Product features and delivery status

| Feature | Priority | Current implementation status |
|---|---|---|
| User accounts | Must | Authentication helpers, profile trigger, account screens, verification and password recovery implemented |
| Product search and price comparison | Must | Search screen and database search function implemented |
| Store details and queue status | Must | Store detail screen and queue status view implemented |
| Cross-store basket | Must | Basket totals, missing-item handling, account sync and guest merge implemented |
| Queue/price/stock reports | Must | S5 submission screen, validation and database report rules implemented |
| Suburb selection | Should | Selector and saved suburb API implemented |
| Savings dashboard | Should | Dashboard, savings API, notifications and account settings implemented |
| Price-drop email | Should | Email rule and scheduled Vercel Cron workflow implemented |
| Admin/Retailer dashboards | Deferred | Excluded from MVP |
| Three.js experience | Deferred | Future enhancement |

Implementation status does not automatically mean production acceptance has been completed. The manual checks in [TEST_PLAN.md](TEST_PLAN.md) remain the release evidence checklist.

## 5. Collaboration and delivery process

The team uses GitHub as the central collaboration space:

1. Requirements and acceptance criteria are documented in the PRD and GitHub issues.
2. Work is split into issue-sized tasks and assigned to team members.
3. Developers create feature branches from the shared `main` branch.
4. Changes are submitted through pull requests with a summary, test evidence and screenshots for interface changes.
5. Another team member reviews the pull request before merge.
6. Merged changes are deployed through the Vercel/GitHub integration.
7. QA records test coverage, outstanding risks and manual release checks in the test plan.

The team uses Stitch boards for interface direction and keeps implementation decisions in [docs/IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md).

## 6. Technology and architecture

- **Frontend:** React 19, Vite 8 and Tailwind CSS.
- **API:** Node.js and Express 5.
- **Database and authentication:** Supabase PostgreSQL and Supabase Auth.
- **Security:** PostgreSQL Row Level Security and server-only service-role credentials.
- **Hosting:** Vercel for the static client and Express serverless API; Supabase for managed backend services.
- **Testing:** Jest, Testing Library, Node's test runner and pgTAP.
- **Collaboration:** GitHub Issues, Pull Requests, Actions and Projects; Google Stitch for design.

## 7. Quality assurance and deployment

The QA plan maps the implementation-plan test cases to test locations, ownership and status. Automated checks cover client behaviour, server routes and database rules. Manual release checks cover the production application, email flows, offline behaviour, responsive layouts, accessibility and performance.

The production application is available at [https://queueless-copilot.vercel.app/](https://queueless-copilot.vercel.app/).

The full CI upgrade is under review in [PR #38](https://github.com/mpho09/Queueless/pull/38). Until it is merged, the team should not claim that lint, typecheck, tests and build are all enforced by the upstream `main` branch.

## 8. Outstanding actions before final sign-off

- Complete the live manual QA checklist and attach dated evidence.
- Confirm that the latest database migrations are applied to the hosted Supabase project.
- Obtain teammate review and merge the CI workflow.
- Ensure the Team Loom/demo link is added to the README once recording is complete.
- Keep deferred features clearly outside the MVP acceptance scope.

## 9. Project artefacts

- [README and team overview](../README.md)
- [Product Requirements Document](PRD.md)
- [Build Report](BUILD.md)
- [Implementation Plan](IMPLEMENTATION_PLAN.md)
- [QA Test Plan](TEST_PLAN.md)
- [GitHub repository](https://github.com/mpho09/Queueless)
- [GitHub project board](https://github.com/users/mpho09/projects/1)
- [Stitch design boards](https://stitch.withgoogle.com/projects/14854798444949179025)

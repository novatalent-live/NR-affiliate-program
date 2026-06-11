# Nova Recruiter Partners — Affiliate Program

Hackathon project: a recruiter affiliate program for **Nova Recruiter** that lets recruiters monetize by referring new leads (companies/recruiters who become Nova Recruiter customers).

## What it is

A **Next.js (App Router + TypeScript)** web app on Nova's dark/teal brand, with an affiliate role and an admin role. Currently runs on seeded mock data; real auth + database (Supabase) is the next phase.

### Surfaces / routes
| Route | Description |
|-------|-------------|
| `/` | Landing — program info, incentives, how-it-works, tiers, FAQ, CTA |
| `/apply` | Public application form (LinkedIn + background required) |
| `/login` | Partner login + demo-account quick-fill |
| `/dashboard` | Affiliate app — overview, referrals, earnings, leaderboard, agreement |
| `/admin` | Admin app — KPIs, applications queue, affiliate CRM, churn radar, leaderboard |

## Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.
Requires **Node 18+** (built on Node 24).

## Project structure

```
app/
  layout.tsx        root layout (Inter font, metadata)
  globals.css       all brand CSS (ported from the original prototype)
  page.tsx          landing page
  apply/page.tsx    application form
  login/page.tsx    login
  dashboard/page.tsx  affiliate app
  admin/page.tsx    admin app
components/
  Topbar.tsx        public top bar
  AppTopbar.tsx     in-app top bar (role switch + logout)
lib/
  mock.ts           seed/mock data + TypeScript types  ← swap for Supabase queries
  ui.tsx            shared render helpers (KPI, tags, charts, name cells)
design-reference/   original single-file HTML prototype (reference only)
```

## Team workflow

- `main` is the stable branch. **Don't commit directly to it.**
- Each person works on a feature branch: `git checkout -b feature/your-name-thing`
- Push your branch and open a Pull Request for review before merging into `main`.
- Pull `main` often: `git checkout main && git pull` (then `npm install` if `package.json` changed).
- Keep the repo **outside OneDrive** (e.g. `C:\dev\nova-affiliate`) — OneDrive corrupts git.

## Status

Working Next.js prototype on mock data. All routes build and serve. Next phase: Supabase auth + persistence (application funnel saves, dashboards read live data).

## Open items

- Wire Supabase: real login (replace the `demo` flow), persist applications, live dashboard data.
- Decide whether to add a 100–250 network-reach bucket.
- Wire churn alerts to send real Slack/Gmail nudges.
- Connect Metabase / live data for referral/performance metrics.
- Optional: pitch deck.

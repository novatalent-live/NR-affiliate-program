# Nova Recruiter Partners — Affiliate Program

Hackathon project: a recruiter affiliate program for **Nova Recruiter** that lets recruiters monetize by referring new leads (companies/recruiters who become Nova Recruiter customers).

## What it is

A single self-contained web app (`nova-recruiter-affiliate-program.html`) on Nova's dark/teal brand, with one login and two roles (Affiliate / Admin) toggled via a top-right switcher. Seeded with realistic demo data.

### Surfaces
1. **Landing page** — program info, incentives (€75/qualified lead, 20% recurring), how-it-works, partner tiers (Bronze/Silver/Gold), FAQ, CTA.
2. **Onboarding funnel** — public application form → admin reviews and accepts/rejects → approved affiliate fills contract inputs and activates. Approval generates a partner agreement.
3. **Affiliate dashboard** — referral link, referral pipeline, earnings, gamified leaderboard + badges/tier progress.
4. **Admin side** — program KPIs, applications queue, affiliate CRM, churn radar flagging disengaged affiliates with recommended actions.

## Run it

It's a single HTML file with no build step. Open `nova-recruiter-affiliate-program.html` in any browser.

## Team workflow

- `main` is the stable branch. Don't commit directly to it.
- Each person works on a feature branch: `git checkout -b feature/your-name-thing`
- Push your branch and open a Pull Request for review before merging into `main`.
- Pull `main` often to stay in sync: `git checkout main && git pull`.

## Status

Working prototype. Application form has required LinkedIn + background fields; reach buckets are Less than 10 / 10–50 / 50–100 / More than 250; back-to-home buttons on apply/login screens.

## Open items

- Decide whether to add a 100–250 network-reach bucket.
- Wire churn alerts to send real Slack/Gmail nudges.
- Connect Metabase for live referral/performance data (currently mocked).
- Optional: pitch deck.

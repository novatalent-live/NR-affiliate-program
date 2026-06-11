# Team setup — GitHub

> Security note: never paste a Personal Access Token (PAT) into chat, commit it, or share it in plaintext. If one is exposed, revoke it at https://github.com/settings/tokens and make a new one. Prefer **Git Credential Manager** or `gh auth login` over putting a token in a URL.

## 0. Work outside OneDrive

OneDrive and git corrupt each other. Each person should keep the repo in a normal local path, e.g. `C:\dev\nova-affiliate` (not inside OneDrive/Documents).

## 1. Repo owner (one person, once)

Copy these files into a fresh local folder outside OneDrive:
`nova-recruiter-affiliate-program.html`, `README.md`, `.gitignore`, `SETUP.md`

Then:

```bash
cd C:\dev\nova-affiliate
git init
git add -A
git commit -m "Initial commit: Nova Recruiter Partners prototype"
git branch -M main
# Create an empty PRIVATE repo on github.com (do NOT add a README there)
git remote add origin https://github.com/<your-org>/nova-recruiter-affiliate-program.git
git push -u origin main
```

When git asks for a password, paste your **PAT** (not your account password). Or run `gh auth login` once and skip token prompts entirely.

Then invite the other three under **repo → Settings → Collaborators**.

## 2. Everyone else

Clone **outside OneDrive** (e.g. into `C:\dev\`):

```bash
git clone https://github.com/francofiorioli-lab/nova-recruiter-affiliate-program.git
cd nova-recruiter-affiliate-program
npm install                 # one time (and again whenever package.json changes)
npm run dev                 # http://localhost:3000

git checkout -b feature/<yourname>-<thing>
# ...edit...
git add -A && git commit -m "what changed"
git push -u origin feature/<yourname>-<thing>
# open a Pull Request, review, merge into main
```

Pull `main` often: `git checkout main && git pull` (then `npm install` if deps changed).

## 3. The codebase is split so you don't collide

The app is **Next.js (App Router + TypeScript)** — already refactored into separate files so four people can work in parallel without constant conflicts. Each route/area is a different file:

```
app/page.tsx           landing
app/apply/page.tsx     application form
app/login/page.tsx     login
app/dashboard/page.tsx affiliate app
app/admin/page.tsx     admin app
app/globals.css        all brand CSS
lib/mock.ts            seed/mock data + types  (swap for Supabase later)
lib/ui.tsx             shared UI helpers (KPI, tags, charts)
components/            shared top bars
```

Touch shared files (`globals.css`, `lib/`) sparingly and in small PRs — those are the only real collision points.

## 4. Suggested division of work

- **Person A — Landing & content:** hero, incentives, tiers, FAQ, brand polish. Decide on adding a "Between 100 and 250" reach bucket.
- **Person B — Onboarding & contract:** application form, admin approve/reject, contract step, real document generation (Drive).
- **Person C — Affiliate dashboard:** referrals, earnings, leaderboard, gamification, and wiring real data (Metabase) in place of mocks.
- **Person D — Admin CRM & churn radar:** affiliate CRM, churn scoring, and real re-engagement actions (Slack/Gmail nudges).

Keep PRs small and merge often.

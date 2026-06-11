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

```bash
git clone https://github.com/<your-org>/nova-recruiter-affiliate-program.git
cd nova-recruiter-affiliate-program
git checkout -b feature/<yourname>-<thing>
# ...edit...
git add -A && git commit -m "what changed"
git push -u origin feature/<yourname>-<thing>
# open a Pull Request, review, merge into main
```

Pull `main` often: `git checkout main && git pull`.

## 3. Avoid constant merge conflicts (important)

Right now everything lives in **one HTML file**, so four people editing it will collide constantly. First task before splitting work: refactor into separate files so each person owns different ones, e.g.

```
index.html          (markup + screen containers)
styles.css          (all CSS)
data.js             (seed/mock data)
app.js              (routing, render, actions)
```

After that, the division below maps roughly one-owner-per-area.

## 4. Suggested division of work

- **Person A — Landing & content:** hero, incentives, tiers, FAQ, brand polish. Decide on adding a "Between 100 and 250" reach bucket.
- **Person B — Onboarding & contract:** application form, admin approve/reject, contract step, real document generation (Drive).
- **Person C — Affiliate dashboard:** referrals, earnings, leaderboard, gamification, and wiring real data (Metabase) in place of mocks.
- **Person D — Admin CRM & churn radar:** affiliate CRM, churn scoring, and real re-engagement actions (Slack/Gmail nudges).

Keep PRs small and merge often.
